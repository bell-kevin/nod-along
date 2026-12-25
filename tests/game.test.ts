import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addPlayer,
  afterVerdict,
  canStart,
  castVote,
  clueOrder,
  flipCards,
  goToVote,
  imposterCount,
  leaveRound,
  maxImposters,
  movePlayerUp,
  nameProblem,
  newTable,
  passPhone,
  playersFor,
  removePlayer,
  setOptions,
  settle,
  startRound,
  takePhone,
} from '../src/engine/game.ts';
import type { Table } from '../src/engine/game.ts';
import { CATEGORIES } from '../src/engine/words.ts';
import { seeded, tableOf } from './helpers.ts';

const round = (t: Table) => {
  assert.ok(t.round);
  return t.round;
};

/** Passes the phone all the way around and moves on to the vote. */
function toVote(t: Table): Table {
  while (round(t).phase === 'deal') t = passPhone(takePhone(t));
  return goToVote(t);
}

test('names are tidied, and repeats, blanks and a 13th player are turned away', () => {
  let t = addPlayer(newTable(), '  Mary   Ann ');
  assert.equal(t.players[0].name, 'Mary Ann');
  assert.match(nameProblem(t, 'mary ann') ?? '', /already/);
  assert.ok(nameProblem(t, '   '));
  t = tableOf(12);
  assert.equal(t.players.length, 12);
  assert.equal(addPlayer(t, 'Max').players.length, 12);
});

test('a round needs three players and at least one word list', () => {
  assert.equal(canStart(tableOf(2)), false);
  assert.equal(canStart(tableOf(3)), true);
  assert.equal(canStart(setOptions(tableOf(3), { categories: [] })), false);
  assert.equal(startRound(tableOf(2), seeded(1)).round, null);
});

test('one imposter for every three players, up to three', () => {
  assert.deepEqual([0, 3, 5, 6, 8, 9, 12].map(maxImposters), [1, 1, 1, 2, 2, 3, 3]);
  for (const n of [1, 2, 3]) {
    assert.equal(maxImposters(playersFor(n)), n);
    if (n > 1) assert.equal(maxImposters(playersFor(n) - 1), n - 1);
  }
  // Asking for more than the group is big enough for gives the most it can have.
  assert.equal(imposterCount(setOptions(tableOf(9), { imposters: 5 })), 3);
  assert.equal(imposterCount(setOptions(tableOf(5), { imposters: 2 })), 1);
});

test('the number of imposters picked follows the group and survives fixing a name', () => {
  let t = setOptions(tableOf(6), { imposters: 2 });
  assert.equal(imposterCount(t), 2);
  t = removePlayer(t, 6);
  assert.equal(imposterCount(t), 1);
  // Changing something else meanwhile doesn't lose the pick.
  t = setOptions(t, { showCategory: false });
  // Adding the name back brings the pick back.
  assert.equal(imposterCount(addPlayer(t, 'Fay')), 2);
  // Playing a round with one settles it: a bigger group stays at one until someone picks two.
  t = startRound(t, seeded(4));
  assert.equal(round(t).imposters.length, 1);
  t = addPlayer(leaveRound(t), 'Fay');
  assert.equal(imposterCount(t), 1);
});

test('growing the group never adds imposters by itself', () => {
  assert.equal(imposterCount(tableOf(12)), 1);
});

test('every round has the right number of different imposters and a word from its category', () => {
  const rng = seeded(7);
  for (const [players, imposters] of [[3, 1], [6, 2], [12, 3]]) {
    let t = setOptions(tableOf(players), { imposters });
    for (let i = 0; i < 200; i++) {
      t = startRound(t, rng);
      const r = round(t);
      assert.equal(new Set(r.imposters).size, imposters);
      assert.ok(CATEGORIES.find((c) => c.name === r.category)?.words.includes(r.word));
    }
  }
});

test('everyone is equally likely to be the imposter, and going first gives nothing away', () => {
  const rng = seeded(42);
  const t = tableOf(5);
  const faked = new Map<number, number>();
  let imposterFirst = 0;
  const rounds = 20000;
  for (let i = 0; i < rounds; i++) {
    const r = round(startRound(t, rng));
    faked.set(r.imposters[0], (faked.get(r.imposters[0]) ?? 0) + 1);
    if (r.starter === r.imposters[0]) imposterFirst++;
  }
  for (const p of t.players) assert.ok(Math.abs((faked.get(p.id) ?? 0) / rounds - 0.2) < 0.015);
  assert.ok(Math.abs(imposterFirst / rounds - 0.2) < 0.015);
});

test('words only repeat once the chosen lists run out', () => {
  const rng = seeded(3);
  let t = setOptions(tableOf(3), { categories: ['animals'] });
  const animals = CATEGORIES[0].words;
  const seen = new Set<string>();
  for (let i = 0; i < animals.length; i++) {
    t = startRound(t, rng);
    seen.add(round(t).word);
  }
  assert.equal(seen.size, animals.length);
  t = startRound(t, rng);
  assert.ok(animals.includes(round(t).word));
  assert.equal(t.used.length, 1);
});

test('the phone goes to each player once, in seat order, and never back', () => {
  let t = startRound(tableOf(4), seeded(5));
  const turns: number[] = [];
  while (round(t).phase === 'deal') {
    assert.equal(round(t).inHand, false);
    // Passing on without taking the phone does nothing.
    assert.equal(passPhone(t), t);
    t = takePhone(t);
    turns.push(round(t).turn);
    t = passPhone(t);
  }
  assert.deepEqual(turns, [0, 1, 2, 3]);
  assert.equal(round(t).phase, 'clues');
  assert.equal(takePhone(t), t);
});

test('clues start with the starter and go around the circle', () => {
  const t = startRound(tableOf(5), seeded(9));
  const order = clueOrder(t).map((p) => p.id);
  assert.equal(order[0], round(t).starter);
  assert.equal(new Set(order).size, 5);
  for (let i = 1; i < 5; i++) assert.equal(order[i], (order[i - 1] % 5) + 1);
});

test('catching the imposter pays everyone else, and a right guess pays the imposter', () => {
  const t = toVote(startRound(tableOf(4), seeded(11)));
  const [faker] = round(t).imposters;
  const verdict = castVote(t, [faker]);
  assert.equal(round(verdict).flipped, false);
  // The card has to be turned over first.
  assert.equal(afterVerdict(verdict), verdict);
  const guess = afterVerdict(flipCards(verdict));
  assert.equal(round(guess).phase, 'guess');
  for (const [right, points] of [[[], 0], [[faker], 1]] as [number[], number][]) {
    const done = settle(guess, right);
    assert.equal(round(done).phase, 'scores');
    for (const p of done.players) assert.equal(p.score, p.id === faker ? points : 1);
    // Points can't be counted twice.
    assert.equal(settle(done, right), done);
  }
});

test('an imposter who gets away earns two, and nobody else scores', () => {
  const t = toVote(startRound(tableOf(4), seeded(12)));
  const [faker] = round(t).imposters;
  const innocent = t.players.find((p) => p.id !== faker)!.id;
  for (const vote of [[innocent], []]) {
    const done = afterVerdict(flipCards(castVote(t, vote)));
    assert.equal(round(done).phase, 'scores');
    for (const p of done.players) assert.equal(p.score, p.id === faker ? 2 : 0);
  }
});

test('with two imposters, one caught and one away', () => {
  const t = toVote(startRound(setOptions(tableOf(7), { imposters: 2 }), seeded(13)));
  const [a, b] = round(t).imposters;
  const innocent = t.players.find((p) => p.id !== a && p.id !== b)!.id;
  assert.equal(castVote(t, [a, b, innocent]), t);
  const done = settle(afterVerdict(flipCards(castVote(t, [a, innocent]))), []);
  for (const p of done.players) assert.equal(p.score, p.id === a ? 0 : p.id === b ? 2 : 1);
});

test('leaving a round keeps the scores and the used word', () => {
  const t = leaveRound(startRound(tableOf(3), seeded(1)));
  assert.equal(t.round, null);
  assert.equal(t.used.length, 1);
});

test('players can be moved to match the seats', () => {
  const t = movePlayerUp(tableOf(3), 3);
  assert.deepEqual(t.players.map((p) => p.name), ['Ana', 'Cy', 'Ben']);
  assert.equal(movePlayerUp(t, 1), t);
});
