import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canStart, chosenLists, newTable, setOptions, startRound } from '../src/engine/game.ts';
import type { Table } from '../src/engine/game.ts';
import {
  MAX_OWN_WORDS,
  MIN_OWN_WORDS,
  OWN_ID,
  OWN_NAME,
  addOwnWords,
  ownWordsLeft,
  removeOwnWords,
} from '../src/engine/ownWords.ts';
import { restoreTable } from '../src/engine/restore.ts';
import { CATEGORIES } from '../src/engine/words.ts';
import { seeded, tableOf } from './helpers.ts';

const FIVE = "Grandma's pie, the blue van, Uncle Ted, Lake cabin, Tuesday tacos";
const withWords = (t: Table, text = FIVE) => addOwnWords(t, text).table;
const onlyOwn = (t: Table) => setOptions(t, { categories: [OWN_ID] });

test('words are tidied, several can go in at once, and repeats stay out', () => {
  const first = addOwnWords(newTable(), '  the   blue van , Uncle Ted,, \n lake cabin');
  assert.deepEqual(first.added, ['The blue van', 'Uncle Ted', 'Lake cabin']);
  assert.equal(first.problem, null);
  assert.equal(first.left, '');
  const again = addOwnWords(first.table, 'uncle ted, Rex');
  assert.deepEqual(again.added, ['Rex']);
  assert.equal(again.left, 'Uncle ted');
  assert.match(again.problem ?? '', /already/);
});

test('blank, too long, too many and "Imposter" are turned away with a reason', () => {
  const t = newTable();
  for (const text of ['', ' , ', 'x'.repeat(25), 'imposter']) {
    const result = addOwnWords(t, text);
    assert.equal(result.table, t);
    assert.ok(result.problem, text);
  }
  const many = Array.from({ length: MAX_OWN_WORDS + 3 }, (_, i) => `Word ${i}`).join(',');
  const full = addOwnWords(t, many);
  assert.equal(full.table.ownWords.length, MAX_OWN_WORDS);
  assert.match(full.problem ?? '', /most/);
});

test('the list joins the others once there are enough words, and can be switched off', () => {
  let t = withWords(tableOf(3), 'One, Two, Three, Four');
  assert.equal(MIN_OWN_WORDS, 5);
  assert.equal(chosenLists(t).length, CATEGORIES.length);
  assert.equal(canStart(onlyOwn(t)), false);
  t = withWords(t, 'Five');
  assert.equal(chosenLists(t).at(-1)?.name, OWN_NAME);
  // Switched off, it stays off when more words come in.
  t = setOptions(t, { categories: ['food'] });
  t = withWords(t, 'Six');
  assert.deepEqual(chosenLists(t).map((c) => c.id), ['food']);
});

test('a round can use only the words people added, without repeats until they run out', () => {
  const rng = seeded(21);
  let t = onlyOwn(withWords(tableOf(4)));
  assert.equal(canStart(t), true);
  const seen = new Set<string>();
  for (let i = 0; i < 5; i++) {
    assert.equal(ownWordsLeft(t), 5 - i);
    t = startRound(t, rng);
    assert.equal(t.round?.category, OWN_NAME);
    seen.add(t.round?.word ?? '');
  }
  assert.deepEqual([...seen].sort(), [...t.ownWords].sort());
  assert.ok(t.ownWords.includes(startRound(t, rng).round?.word ?? ''));
});

test('own words come up beside the built-in ones', () => {
  const rng = seeded(22);
  const t = withWords(tableOf(4));
  let own = 0;
  for (let i = 0; i < 1300; i++) if (startRound(t, rng).round?.category === OWN_NAME) own++;
  // One list out of thirteen.
  assert.ok(own > 60 && own < 140, String(own));
});

test('taking words out below the minimum takes the list out of play', () => {
  const t = onlyOwn(withWords(tableOf(3)));
  const fewer = removeOwnWords(t, ['Uncle Ted']);
  assert.equal(fewer.ownWords.length, 4);
  assert.equal(canStart(fewer), false);
});

test('words come back after a reload, and a damaged list keeps what it can', () => {
  const t = onlyOwn(withWords(tableOf(3)));
  const { ownWords, ...rest } = t;
  const back = restoreTable(JSON.parse(JSON.stringify(rest)), JSON.parse(JSON.stringify(ownWords)));
  assert.deepEqual(back.ownWords, t.ownWords);
  assert.deepEqual(back.options.categories, [OWN_ID]);
  // The words don't depend on the rest of the save.
  assert.deepEqual(restoreTable('broken', ownWords).ownWords, t.ownWords);
  assert.deepEqual(restoreTable(null, ['Rex', 5, null, 'rex', ' ', 'y'.repeat(99)]).ownWords, ['Rex']);
  assert.deepEqual(restoreTable(null, { no: 1 }).ownWords, []);
});

test('a game saved before own words existed still opens, round and all', () => {
  const old = JSON.parse(
    '{"players":[{"id":1,"name":"Ana","score":2},{"id":2,"name":"Ben","score":1},{"id":3,"name":"Cy","score":0}],' +
      '"options":{"categories":["animals","food"],"imposters":1,"showCategory":false},"used":["Owl","Tacos"],' +
      '"round":{"phase":"clues","category":"Food","word":"Tacos","imposters":[2],"starter":3,"turn":3,"inHand":false,' +
      '"accused":[],"flipped":false,"gained":{}}}',
  );
  const t = restoreTable(old, null);
  assert.deepEqual(t.players, old.players);
  assert.deepEqual(t.options, old.options);
  assert.deepEqual(t.used, old.used);
  assert.equal(t.round?.word, 'Tacos');
  assert.deepEqual(t.ownWords, []);
});
