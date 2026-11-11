// Reading speed (R18): how long a text takes you, from one timed reading. Until you time one, 200 words a minute.
export const DEFAULT_WPM = 200;
export const WPM_MIN = 100;
export const WPM_MAX = 450;
// Faster than this for the timed passage means it was skimmed, so the result is not kept.
const MIN_SECONDS = 15;

// Words a minute from one timed reading, rounded to 5 and kept inside the range. Null when it was too quick to trust.
export function measureWpm(words: number, ms: number): number | null {
  if (words <= 0 || ms < MIN_SECONDS * 1000) return null;
  const wpm = Math.round((words / (ms / 60_000)) / 5) * 5;
  return Math.min(WPM_MAX, Math.max(WPM_MIN, wpm));
}

// Whole minutes for a text at your speed, never less than one.
export function minutesFor(words: number, wpm: number): number {
  return Math.max(1, Math.round(words / wpm));
}

export function validWpm(n: number): boolean {
  return Number.isInteger(n) && n >= WPM_MIN && n <= WPM_MAX;
}
