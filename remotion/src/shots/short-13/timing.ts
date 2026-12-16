// Shared VO timing helpers for short-13 (beats derive from the generated VO).
import { VO } from './vo.gen';

export const FPS = 30;
export const f = (s: number) => Math.round(s * FPS);
const norm = (w: string) => w.replace(/[^A-Za-z0-9']/g, '').toLowerCase();
// global SECOND at which word `word` (nth occurrence) starts in VO line i
export const wordAt = (i: number, word: string, nth = 0): number => {
  const q = norm(word);
  const hits = (VO[i].words ?? []).filter((w) => norm(w.w) === q);
  return hits[nth]?.start ?? VO[i].start;
};
// LOCAL frame (relative to a Sequence starting at global frame `from`) of a word
export const lf = (from: number, i: number, word: string, nth = 0) => f(wordAt(i, word, nth)) - from;
export const lineStartFrame = (i: number) => (i === 0 ? 0 : f(VO[i].start - 0.15));
// VO line index per beat (must match shorts/short-13-stranded/beats.json order)
export const L = { storm: 0, wave: 1, black: 2, wake: 3, panic: 4, threes: 5, shelter: 6, sea: 7, water: 8, signal: 9, calm: 10, twist: 11, smoke: 12, choice: 13 } as const;
