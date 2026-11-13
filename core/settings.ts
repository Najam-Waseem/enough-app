import { DEFAULT_SETTINGS, RECALL_CAP_MAX, type Settings } from './sessionPlanner';
import { DEFAULT_WPM, validWpm } from './readingSpeed';

// What the Settings screen offers. Stored values are checked against these, so a bad value falls back.
export const DECK_SIZES = [5, 10, 15, 20] as const;
export const RECALL_CAPS = [0, 1, 3, 5, RECALL_CAP_MAX] as const;
export const MIXES = [
  { label: 'More hand-picked', share: 0.8 },
  { label: 'Balanced', share: 0.5 },
  { label: 'More variety', share: 0.2 },
] as const;

export const SETTING_KEYS = { deckSize: 'deck_size', recallCap: 'recall_cap', curatedShare: 'curated_share' } as const;

// rows: the settings table as key to text value.
export function parseSettings(rows: Record<string, string | undefined>): Settings {
  const pick = <T extends number>(raw: string | undefined, allowed: readonly T[], fallback: T): T => {
    const n = Number(raw);
    return raw !== undefined && (allowed as readonly number[]).includes(n) ? (n as T) : fallback;
  };
  return {
    deckSize: pick(rows[SETTING_KEYS.deckSize], DECK_SIZES, DEFAULT_SETTINGS.deckSize as (typeof DECK_SIZES)[number]),
    recallCap: pick(rows[SETTING_KEYS.recallCap], RECALL_CAPS, DEFAULT_SETTINGS.recallCap as (typeof RECALL_CAPS)[number]),
    curatedShare: pick(rows[SETTING_KEYS.curatedShare], MIXES.map((m) => m.share), DEFAULT_SETTINGS.curatedShare),
  };
}

// Preferences that are not part of planning: reminder, look, first-run flag.
export const REMINDER_OFF = -1;
export const REMINDER_TIMES = [REMINDER_OFF, 8 * 60, 12 * 60, 18 * 60, 21 * 60] as const; // minutes after midnight
export const THEMES = ['system', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];
// Reading text sizes in sp, inside the 15 to 26 range in ui/tokens.ts.
export const READER_SIZES = [
  { label: 'Small', size: 16 },
  { label: 'Medium', size: 18 },
  { label: 'Large', size: 22 },
] as const;

// Late-night swap: from this time until SWAP_UNTIL the app opens on one short read instead of Today.
export const SWAP_OFF = -1;
export const SWAP_TIMES = [SWAP_OFF, 21 * 60, 22 * 60, 23 * 60] as const; // minutes after midnight
export const SWAP_UNTIL = 5 * 60;

// Reading text in the serif (Newsreader) or the sans (Inter); the names are the keys of `fonts` in ui/tokens.ts.
export const READER_FONTS = [
  { label: 'Serif', font: 'serif' },
  { label: 'Sans', font: 'sans' },
] as const;
export type ReaderFont = (typeof READER_FONTS)[number]['font'];

export type Prefs = { reminder: number; theme: Theme; readerSize: number; readerFont: ReaderFont; onboarded: boolean; swapFrom: number; wpm: number; lock: boolean; newsOn: boolean; watchOn: boolean; reduceMotion: boolean };
export const DEFAULT_PREFS: Prefs = { reminder: REMINDER_OFF, theme: 'system', readerSize: 18, readerFont: 'serif', onboarded: false, swapFrom: SWAP_OFF, wpm: DEFAULT_WPM, lock: false, newsOn: false, watchOn: false, reduceMotion: false };
export const PREF_KEYS = { reminder: 'reminder_minutes', theme: 'theme', readerSize: 'reader_size', readerFont: 'reader_font', onboarded: 'onboarded', swapFrom: 'swap_from', wpm: 'reading_wpm', lock: 'app_lock', newsOn: 'news_on', watchOn: 'watch_on', reduceMotion: 'reduce_motion' } as const;

// App lock: after the app has been away this long, it asks for your fingerprint or phone PIN again.
export const LOCK_AFTER_MS = 30_000;

// nowMinutes: minutes after local midnight. The window runs past midnight to SWAP_UNTIL.
export function inSwapHours(nowMinutes: number, swapFrom: number): boolean {
  return swapFrom !== SWAP_OFF && (nowMinutes >= swapFrom || nowMinutes < SWAP_UNTIL);
}

export function reminderLabel(minutes: number): string {
  return minutes === REMINDER_OFF ? 'Off' : `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

export function parsePrefs(rows: Record<string, string | undefined>): Prefs {
  const reminder = Number(rows[PREF_KEYS.reminder]);
  const size = Number(rows[PREF_KEYS.readerSize]);
  const theme = rows[PREF_KEYS.theme];
  const swap = Number(rows[PREF_KEYS.swapFrom]);
  const wpm = Number(rows[PREF_KEYS.wpm]);
  return {
    reminder: rows[PREF_KEYS.reminder] !== undefined && (REMINDER_TIMES as readonly number[]).includes(reminder) ? reminder : DEFAULT_PREFS.reminder,
    theme: (THEMES as readonly (string | undefined)[]).includes(theme) ? (theme as Theme) : DEFAULT_PREFS.theme,
    readerSize: READER_SIZES.some((s) => s.size === size) ? size : DEFAULT_PREFS.readerSize,
    readerFont: READER_FONTS.find((f) => f.font === rows[PREF_KEYS.readerFont])?.font ?? DEFAULT_PREFS.readerFont,
    onboarded: rows[PREF_KEYS.onboarded] === '1',
    swapFrom: rows[PREF_KEYS.swapFrom] !== undefined && (SWAP_TIMES as readonly number[]).includes(swap) ? swap : DEFAULT_PREFS.swapFrom,
    wpm: rows[PREF_KEYS.wpm] !== undefined && validWpm(wpm) ? wpm : DEFAULT_PREFS.wpm,
    lock: rows[PREF_KEYS.lock] === '1',
    newsOn: rows[PREF_KEYS.newsOn] === '1',
    watchOn: rows[PREF_KEYS.watchOn] === '1',
    reduceMotion: rows[PREF_KEYS.reduceMotion] === '1',
  };
}
