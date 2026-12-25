import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATEGORIES } from '../src/engine/words.ts';

test('every list has plenty of short, tidy, different words', () => {
  assert.equal(new Set(CATEGORIES.map((c) => c.id)).size, CATEGORIES.length);
  for (const { name, words } of CATEGORIES) {
    assert.ok(words.length >= 40, `${name} has ${words.length}`);
    assert.equal(new Set(words.map((w) => w.toLowerCase())).size, words.length, `${name} repeats a word`);
    for (const w of words) {
      assert.match(w, /^\p{Lu}[\p{L} -]+$/u, w);
      assert.ok(w.length <= 20, w);
      assert.notEqual(w, 'Imposter');
    }
  }
});
