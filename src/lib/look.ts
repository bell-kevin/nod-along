import type { CSSProperties } from 'react';

/** One colour per seat. All of them are light enough for dark text. */
const TINTS = [
  '#ffc93c', '#7cc7ff', '#ff927a', '#6fe0b0', '#ff9ecb', '#c5e65a',
  '#c3adff', '#ffab4c', '#5fd9d9', '#e6cf9c', '#a3b8ff', '#ffb3ae',
];

export const tint = (playerId: number): string => TINTS[(playerId - 1 + TINTS.length) % TINTS.length];

export const tintStyle = (playerId: number): CSSProperties => ({ '--tint': tint(playerId) }) as CSSProperties;

/**
 * Lets the stylesheet shrink big text so its longest word still fits on one
 * line. See .fit in index.css.
 */
export const fitStyle = (text: string): CSSProperties =>
  ({
    '--longest': Math.max(4, ...text.split(/[\s-]+/).map((w) => w.length)),
    // A long phrase takes several lines, so it starts smaller.
    ...(text.length > 20 && { '--most': '2.4rem' }),
  }) as CSSProperties;

/** "Ana", "Ana and Ben", "Ana, Ben and Cy". */
export function joinNames(names: string[]): string {
  if (names.length < 2) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
