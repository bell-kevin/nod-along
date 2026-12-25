/**
 * The rules of the game, with no browser code. Every function returns a new
 * table, so the screens and the tests share one set of rules.
 */
import { ownList } from './ownWords.ts';
import { CATEGORIES } from './words.ts';
import type { Category } from './words.ts';

export type Rng = () => number;

export interface Player {
  id: number;
  name: string;
  score: number;
}

export interface Options {
  /** Ids of the word lists to draw from. */
  categories: string[];
  /**
   * How many imposters were asked for. A smaller group plays with fewer:
   * see imposterCount.
   */
  imposters: number;
  /** Shows the word's category to everyone, the imposter included. */
  showCategory: boolean;
}

/**
 * deal:    the phone goes around and each player looks at their card
 * clues:   everyone gives clues out loud
 * vote:    the group picks who it thinks is faking
 * verdict: the picked players' cards are turned over
 * guess:   a caught imposter gets one try at the word
 * scores:  points for the round
 */
export type Phase = 'deal' | 'clues' | 'vote' | 'verdict' | 'guess' | 'scores';

export interface Round {
  phase: Phase;
  category: string;
  word: string;
  /** Ids of the players who are faking. */
  imposters: number[];
  /** Id of the player who gives the first clue. */
  starter: number;
  /** Deal: whose turn it is to look, as a position in the player list. */
  turn: number;
  /** Deal: false while the phone is being handed over, true once that player has it. */
  inHand: boolean;
  /** Ids the group voted for. Empty when it couldn't agree. */
  accused: number[];
  /** Verdict: whether the accused cards have been turned over. */
  flipped: boolean;
  /** Points each player got this round, by player id. */
  gained: Record<number, number>;
}

export interface Table {
  players: Player[];
  options: Options;
  /** Words the players added themselves. See ownWords.ts. */
  ownWords: string[];
  /** Words already played, so they don't come up again until a list runs out. */
  used: string[];
  round: Round | null;
}

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const MAX_NAME = 20;

export const POINTS = {
  /** To everyone else, for each imposter the group catches. */
  caught: 1,
  /** To an imposter nobody caught. */
  escaped: 2,
  /** To a caught imposter who then names the word. */
  guessed: 1,
};

export function newTable(): Table {
  return {
    players: [],
    options: { categories: CATEGORIES.map((c) => c.id), imposters: 1, showCategory: true },
    ownWords: [],
    used: [],
    round: null,
  };
}

/** One imposter for every three players, so the others always outnumber them. */
const PLAYERS_PER_IMPOSTER = 3;
export const MOST_IMPOSTERS = 3;

/** How many players it takes to have this many imposters. */
export const playersFor = (imposters: number): number => imposters * PLAYERS_PER_IMPOSTER;

/** The most imposters a group of this size can have. */
export function maxImposters(players: number): number {
  return Math.max(1, Math.min(MOST_IMPOSTERS, Math.floor(players / PLAYERS_PER_IMPOSTER)));
}

/** How many imposters the next round will have: the number picked, or as many as the group is big enough for. */
export function imposterCount(table: Table): number {
  return Math.min(table.options.imposters, maxImposters(table.players.length));
}

const cleanName = (name: string) => name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME).trim();
const sameName = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

/** Why a name can't be added, or null when it can. */
export function nameProblem(table: Table, name: string): string | null {
  const clean = cleanName(name);
  if (!clean) return 'Type a name first.';
  if (table.players.length >= MAX_PLAYERS) return `${MAX_PLAYERS} players is the most.`;
  if (table.players.some((p) => sameName(p.name, clean))) return `There's already a ${clean}. Add an initial.`;
  return null;
}

export function addPlayer(table: Table, name: string): Table {
  if (nameProblem(table, name)) return table;
  const id = table.players.reduce((max, p) => Math.max(max, p.id), 0) + 1;
  return { ...table, players: [...table.players, { id, name: cleanName(name), score: 0 }] };
}

/**
 * The number of imposters picked stays as it was, so taking a name out to fix
 * a typo and adding it back doesn't quietly change it.
 */
export function removePlayer(table: Table, id: number): Table {
  return { ...table, players: table.players.filter((p) => p.id !== id) };
}

/** Moves a player one seat earlier, so the list can match where people sit. */
export function movePlayerUp(table: Table, id: number): Table {
  const at = table.players.findIndex((p) => p.id === id);
  if (at < 1) return table;
  const players = [...table.players];
  [players[at - 1], players[at]] = [players[at], players[at - 1]];
  return { ...table, players };
}

export function resetScores(table: Table): Table {
  return { ...table, players: table.players.map((p) => ({ ...p, score: 0 })) };
}

export function setOptions(table: Table, options: Partial<Options>): Table {
  const next = { ...table.options, ...options };
  next.imposters = Math.max(1, Math.min(next.imposters, MOST_IMPOSTERS));
  return { ...table, options: next };
}

/** Every list this table could play with: the built-in ones, and its own once that's long enough. */
export function availableLists(table: Table): Category[] {
  const own = ownList(table);
  return own ? [...CATEGORIES, own] : CATEGORIES;
}

/** The lists that are switched on. */
export function chosenLists(table: Table): Category[] {
  return availableLists(table).filter((c) => table.options.categories.includes(c.id));
}

export function canStart(table: Table): boolean {
  return table.players.length >= MIN_PLAYERS && chosenLists(table).length > 0;
}

const pick = <T>(items: T[], rng: Rng): T => items[Math.min(items.length - 1, Math.floor(rng() * items.length))];

/** Draws a word nobody has played yet. When every chosen list is used up, they all start over. */
function drawWord(table: Table, rng: Rng): { category: string; word: string; used: string[] } {
  const chosen = chosenLists(table);
  let used = table.used;
  const left = () =>
    chosen.map((c) => ({ name: c.name, words: c.words.filter((w) => !used.includes(w)) })).filter((c) => c.words.length);
  let open = left();
  if (!open.length) {
    used = used.filter((w) => !chosen.some((c) => c.words.includes(w)));
    open = left();
  }
  const category = pick(open, rng);
  const word = pick(category.words, rng);
  return { category: category.name, word, used: [...used, word] };
}

/**
 * Starts a round. Who is faking and who goes first are drawn separately, so
 * going first never says anything about who the imposter is.
 */
export function startRound(table: Table, rng: Rng): Table {
  if (!canStart(table)) return table;
  const { category, word, used } = drawWord(table, rng);
  const pool = table.players.map((p) => p.id);
  const count = imposterCount(table);
  const imposters: number[] = [];
  while (imposters.length < count) {
    const id = pick(pool, rng);
    imposters.push(id);
    pool.splice(pool.indexOf(id), 1);
  }
  return {
    ...table,
    used,
    // The number played becomes the pick, so a bigger group later on doesn't
    // get more imposters unless someone asks for them.
    options: { ...table.options, imposters: count },
    round: {
      phase: 'deal',
      category,
      word,
      imposters,
      starter: pick(table.players, rng).id,
      turn: 0,
      inHand: false,
      accused: [],
      flipped: false,
      gained: {},
    },
  };
}

const update = (table: Table, change: Partial<Round>): Table =>
  table.round ? { ...table, round: { ...table.round, ...change } } : table;

/** The next player says they have the phone. */
export function takePhone(table: Table): Table {
  return table.round?.phase === 'deal' ? update(table, { inHand: true }) : table;
}

/** That player is done looking. There is no way back to their card. */
export function passPhone(table: Table): Table {
  const round = table.round;
  if (round?.phase !== 'deal' || !round.inHand) return table;
  const turn = round.turn + 1;
  return turn < table.players.length
    ? update(table, { turn, inHand: false })
    : update(table, { turn, inHand: false, phase: 'clues' });
}

export function goToVote(table: Table): Table {
  return table.round?.phase === 'clues' ? update(table, { phase: 'vote' }) : table;
}

export function castVote(table: Table, accused: number[]): Table {
  const round = table.round;
  if (round?.phase !== 'vote' || accused.length > round.imposters.length) return table;
  // With nobody picked there are no cards to turn over.
  return update(table, { phase: 'verdict', accused: [...accused], flipped: accused.length === 0 });
}

export function flipCards(table: Table): Table {
  return table.round?.phase === 'verdict' ? update(table, { flipped: true }) : table;
}

export const caught = (round: Round): number[] => round.imposters.filter((id) => round.accused.includes(id));
export const escaped = (round: Round): number[] => round.imposters.filter((id) => !round.accused.includes(id));

/** After the verdict: a caught imposter guesses the word, or straight to the scores. */
export function afterVerdict(table: Table): Table {
  const round = table.round;
  if (round?.phase !== 'verdict' || !round.flipped) return table;
  return caught(round).length ? update(table, { phase: 'guess' }) : settle(table, []);
}

/** Ends the round. `guessedRight` holds the caught imposters who named the word. */
export function settle(table: Table, guessedRight: number[]): Table {
  const round = table.round;
  if (!round || (round.phase !== 'verdict' && round.phase !== 'guess')) return table;
  const found = caught(round);
  const gained: Record<number, number> = {};
  for (const p of table.players) {
    if (!round.imposters.includes(p.id)) gained[p.id] = found.length * POINTS.caught;
    else if (!found.includes(p.id)) gained[p.id] = POINTS.escaped;
    else gained[p.id] = guessedRight.includes(p.id) ? POINTS.guessed : 0;
  }
  const players = table.players.map((p) => ({ ...p, score: p.score + gained[p.id] }));
  return { ...table, players, round: { ...round, phase: 'scores', gained } };
}

/** Back to the setup screen. Scores stay; an unfinished round doesn't count. */
export function leaveRound(table: Table): Table {
  return { ...table, round: null };
}

/** Players in the order they give clues: the starter, then around the circle. */
export function clueOrder(table: Table): Player[] {
  const at = Math.max(0, table.players.findIndex((p) => p.id === table.round?.starter));
  return [...table.players.slice(at), ...table.players.slice(0, at)];
}
