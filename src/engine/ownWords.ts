/**
 * Words the players add themselves. They work as one more list beside the
 * built-in ones. Nothing here ever hands back what somebody else typed: the
 * screens show counts, and the words themselves only when someone asks.
 */
import type { Table } from './game.ts';
import type { Category } from './words.ts';

export const OWN_ID = 'own';
export const OWN_NAME = 'Our own words';
/**
 * With fewer than this, an imposter who typed some of the words could guess
 * the secret one from the category alone.
 */
export const MIN_OWN_WORDS = 5;
export const MAX_OWN_WORDS = 200;
export const MAX_WORD = 24;

const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

/** Tidies spaces and starts the word with a capital, like the built-in ones. */
export function tidyWord(text: string): string {
  const word = text.replace(/\s+/g, ' ').trim();
  return word.charAt(0).toLocaleUpperCase() + word.slice(1);
}

/** Why a word can't be used, or null when it can. */
export function wordProblem(word: string, words: string[]): string | null {
  if (word.length > MAX_WORD) return `Keep each one to ${MAX_WORD} letters or fewer.`;
  if (same(word, 'Imposter')) return "That's what the imposter's card says. Pick another word.";
  if (words.some((w) => same(w, word))) return 'That one is already in.';
  if (words.length >= MAX_OWN_WORDS) return `${MAX_OWN_WORDS} words is the most.`;
  return null;
}

/** The players' list, or null while it's too short to play with. */
export function ownList(table: Table): Category | null {
  return table.ownWords.length >= MIN_OWN_WORDS ? { id: OWN_ID, name: OWN_NAME, words: table.ownWords } : null;
}

export interface AddResult {
  table: Table;
  added: string[];
  /** What couldn't be added, to leave in the box, and why. */
  left: string;
  problem: string | null;
}

/** Adds one word or phrase, or several with commas or line breaks between them. */
export function addOwnWords(table: Table, text: string): AddResult {
  const words = [...table.ownWords];
  const added: string[] = [];
  const left: string[] = [];
  let problem: string | null = null;
  for (const word of text.split(/[,\n]/).map(tidyWord)) {
    if (!word) continue;
    const why = wordProblem(word, words);
    if (why) {
      problem ??= why;
      left.push(word);
    } else {
      words.push(word);
      added.push(word);
    }
  }
  if (!added.length) return { table, added, left: left.join(', '), problem: problem ?? 'Type a word first.' };

  const next = { ...table, ownWords: words };
  // The list turns itself on the moment it's long enough, since that's why people add words.
  if (!ownList(table) && ownList(next) && !table.options.categories.includes(OWN_ID)) {
    next.options = { ...table.options, categories: [...table.options.categories, OWN_ID] };
  }
  return { table: next, added, left: left.join(', '), problem };
}

export function removeOwnWords(table: Table, words: string[]): Table {
  return { ...table, ownWords: table.ownWords.filter((w) => !words.includes(w)) };
}

/** How many of the players' words haven't come up yet. */
export const ownWordsLeft = (table: Table): number => table.ownWords.filter((w) => !table.used.includes(w)).length;

/** Reads the saved words back, dropping anything that isn't a usable word. */
export function restoreOwnWords(value: unknown): string[] {
  const words: string[] = [];
  if (!Array.isArray(value)) return words;
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const word = tidyWord(item);
    if (word && !wordProblem(word, words)) words.push(word);
  }
  return words;
}
