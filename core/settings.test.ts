import { parseSettings } from './settings';
import { DEFAULT_SETTINGS, planToday } from './sessionPlanner';

describe('parseSettings', () => {
  it('uses the defaults when nothing is stored', () => {
    expect(parseSettings({})).toEqual(DEFAULT_SETTINGS);
  });

  it('reads stored values', () => {
    expect(parseSettings({ deck_size: '15', recall_cap: '5', curated_share: '0.8' })).toEqual({ deckSize: 15, recallCap: 5, curatedShare: 0.8 });
  });

  it('falls back on anything it does not offer', () => {
    expect(parseSettings({ deck_size: '999', recall_cap: 'abc', curated_share: '0.33' })).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings({ deck_size: '', recall_cap: '-1' })).toEqual(DEFAULT_SETTINGS);
  });

  it('allows no recall cards at all', () => {
    expect(parseSettings({ recall_cap: '0' }).recallCap).toBe(0);
  });
});

describe('curatedShare in the planner', () => {
  const quotes = [
    ...Array.from({ length: 40 }, (_, i) => ({ id: `c${i}` })),
    ...Array.from({ length: 400 }, (_, i) => ({ id: `u${i}`, feed: 1 })),
  ];
  const run = (curatedShare: number) =>
    planToday('2026-11-09', { ...DEFAULT_SETTINGS, curatedShare }, { quotes, recentQuoteIds: [], reads: [], seenReadIds: [], cards: [] }).quotes;

  it('takes more hand-picked quotes when asked', () => {
    expect(run(0.8).filter((q) => q.id.startsWith('c'))).toHaveLength(8);
    expect(run(0.2).filter((q) => q.id.startsWith('c'))).toHaveLength(2);
  });

  it('a bigger deck size gives a bigger deck', () => {
    const plan = planToday('2026-11-09', { ...DEFAULT_SETTINGS, deckSize: 20 }, { quotes, recentQuoteIds: [], reads: [], seenReadIds: [], cards: [] });
    expect(plan.quotes).toHaveLength(20);
  });
});

import { DEFAULT_PREFS, parsePrefs, reminderLabel } from './settings';

describe('parsePrefs', () => {
  it('starts with no reminder, system theme and not onboarded', () => {
    expect(parsePrefs({})).toEqual(DEFAULT_PREFS);
  });

  it('reads stored values', () => {
    expect(parsePrefs({ reminder_minutes: '1080', theme: 'dark', reader_size: '22', onboarded: '1' })).toEqual({ reminder: 1080, theme: 'dark', readerSize: 22, onboarded: true });
  });

  it('ignores values it does not offer', () => {
    expect(parsePrefs({ reminder_minutes: '777', theme: 'purple', reader_size: '99', onboarded: 'yes' })).toEqual(DEFAULT_PREFS);
  });

  it('labels reminder times', () => {
    expect([-1, 480, 720, 1260].map(reminderLabel)).toEqual(['Off', '8:00', '12:00', '21:00']);
  });
});
