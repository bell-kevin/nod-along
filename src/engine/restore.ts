/** Checks a saved table before using it, so a damaged save can't break the game. */
import { MAX_NAME, MAX_PLAYERS, MOST_IMPOSTERS, newTable } from './game.ts';
import type { Phase, Player, Round, Table } from './game.ts';
import { OWN_ID, restoreOwnWords } from './ownWords.ts';
import { CATEGORIES } from './words.ts';

const PHASES: Phase[] = ['deal', 'clues', 'vote', 'verdict', 'guess', 'scores'];
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

function restorePlayers(value: unknown): Player[] {
  if (!Array.isArray(value)) return [];
  const players: Player[] = [];
  for (const p of value) {
    if (!isObject(p) || !isCount(p.id) || typeof p.name !== 'string' || !p.name.trim()) continue;
    if (players.some((q) => q.id === p.id) || players.length >= MAX_PLAYERS) continue;
    players.push({ id: p.id, name: p.name.slice(0, MAX_NAME), score: isCount(p.score) ? p.score : 0 });
  }
  return players;
}

function restoreRound(value: unknown, players: Player[]): Round | null {
  if (!isObject(value)) return null;
  const known = (id: unknown): id is number => players.some((p) => p.id === id);
  const ids = (v: unknown): v is number[] => Array.isArray(v) && v.every(known);
  const { phase, category, word, imposters, starter, turn, accused, flipped, gained } = value;
  if (!PHASES.includes(phase as Phase) || typeof word !== 'string' || !word || typeof category !== 'string') return null;
  if (!ids(imposters) || !imposters.length || !ids(accused) || !known(starter) || !isCount(turn)) return null;
  if (phase === 'deal' && turn >= players.length) return null;
  const points: Record<number, number> = {};
  for (const p of players) {
    const g = isObject(gained) ? gained[p.id] : 0;
    points[p.id] = isCount(g) ? g : 0;
  }
  return {
    phase: phase as Phase,
    category,
    word,
    imposters,
    starter,
    turn,
    // Whoever opens the page again might not be the player who had the phone.
    inHand: false,
    accused,
    flipped: flipped === true,
    gained: points,
  };
}

/**
 * `ownWords` is saved apart from the rest, so an older copy of the game that
 * doesn't know about it, or a damaged save, can't take the words with it.
 */
export function restoreTable(value: unknown, ownWords?: unknown): Table {
  const table = newTable();
  table.ownWords = restoreOwnWords(ownWords);
  if (!isObject(value)) return table;
  table.players = restorePlayers(value.players);
  if (isObject(value.options)) {
    const { categories, imposters, showCategory } = value.options;
    if (Array.isArray(categories)) {
      table.options.categories = [...CATEGORIES.map((c) => c.id), OWN_ID].filter((id) => categories.includes(id));
    }
    if (isCount(imposters)) {
      table.options.imposters = Math.max(1, Math.min(imposters, MOST_IMPOSTERS));
    }
    if (typeof showCategory === 'boolean') table.options.showCategory = showCategory;
  }
  if (Array.isArray(value.used)) table.used = value.used.filter((w): w is string => typeof w === 'string');
  table.round = restoreRound(value.round, table.players);
  return table;
}
