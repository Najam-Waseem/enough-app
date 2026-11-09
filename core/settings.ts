import { DEFAULT_SETTINGS, RECALL_CAP_MAX, type Settings } from './sessionPlanner';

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
