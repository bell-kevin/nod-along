import assert from 'node:assert/strict';
import { test } from 'node:test';
import { castVote, goToVote, imposterCount, newTable, passPhone, startRound, takePhone } from '../src/engine/game.ts';
import { restoreTable } from '../src/engine/restore.ts';
import { seeded, tableOf } from './helpers.ts';

const reload = (value: unknown) => restoreTable(JSON.parse(JSON.stringify(value)));

test('a saved round comes back as it was', () => {
  let t = startRound(tableOf(4), seeded(2));
  assert.deepEqual(reload(t).round, { ...t.round, gained: { 1: 0, 2: 0, 3: 0, 4: 0 } });
  while (t.round?.phase === 'deal') t = passPhone(takePhone(t));
  t = castVote(goToVote(t), [2]);
  const back = reload(t);
  assert.equal(back.round?.phase, 'verdict');
  assert.deepEqual(back.round?.accused, [2]);
  assert.deepEqual(back.used, t.used);
});

test('reopening during the pass covers the card and asks who has the phone', () => {
  const t = takePhone(startRound(tableOf(4), seeded(2)));
  assert.equal(t.round?.inHand, true);
  assert.equal(reload(t).round?.inHand, false);
  assert.equal(reload(t).round?.turn, 0);
});

test('a saved pick can never give a group too many imposters', () => {
  const t = tableOf(9);
  const saved = (imposters: unknown) => reload({ ...t, options: { ...t.options, imposters } });
  assert.equal(imposterCount(saved(3)), 3);
  assert.equal(imposterCount(saved(50)), 3);
  assert.equal(imposterCount(saved(0)), 1);
  assert.equal(imposterCount(saved('two')), 1);
  assert.equal(imposterCount({ ...saved(3), players: t.players.slice(0, 4) }), 1);
});

test('damaged saves fall back to something playable', () => {
  assert.deepEqual(restoreTable(null), newTable());
  assert.deepEqual(restoreTable('nope'), newTable());
  assert.deepEqual(restoreTable({ players: 5, options: [], used: {}, round: 'x' }), newTable());
  const t = startRound(tableOf(3), seeded(2));
  assert.equal(reload({ ...t, round: { ...t.round, imposters: [99] } }).round, null);
  assert.equal(reload({ ...t, round: { ...t.round, turn: 3 } }).round, null);
  assert.equal(reload({ ...t, players: t.players.slice(1), round: t.round }).options.imposters, 1);
});
