import { addPlayer, newTable } from '../src/engine/game.ts';
import type { Rng, Table } from '../src/engine/game.ts';

/** Repeatable random numbers (mulberry32), so a failing test fails every time. */
export function seeded(seed: number): Rng {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NAMES = ['Ana', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hal', 'Ivy', 'Jo', 'Kit', 'Lou'];

export function tableOf(count: number): Table {
  return NAMES.slice(0, count).reduce(addPlayer, newTable());
}
