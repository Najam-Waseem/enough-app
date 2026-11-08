import { addDays } from './dates';
import { DEFAULT_SETTINGS, NO_REPEAT_DAYS, planToday, type PlanInput } from './sessionPlanner';

const quotes = Array.from({ length: 40 }, (_, i) => ({ id: `q${String(i).padStart(3, '0')}` }));
const reads = [
  { id: 'r1', duration_min: 1 },
  { id: 'r2', duration_min: 1 },
  { id: 'r5', duration_min: 5 },
];
const cards = [
  { id: 3, due: '2026-11-05' },
  { id: 1, due: '2026-11-06' },
  { id: 2, due: '2026-11-01' },
  { id: 4, due: '2026-11-04' },
  { id: 5, due: '2026-11-20' },
];
const input = (over: Partial<PlanInput<any, any, any>> = {}) => ({
  quotes, recentQuoteIds: [], reads, seenReadIds: [], cards, ...over,
});
const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe('session planner', () => {
  it('same date and settings give the same plan', () => {
    const a = planToday('2026-11-06', DEFAULT_SETTINGS, input());
    const b = planToday('2026-11-06', DEFAULT_SETTINGS, input());
    expect(b).toEqual(a);
  });

  it('input order does not change the plan', () => {
    const a = planToday('2026-11-06', DEFAULT_SETTINGS, input());
    const b = planToday('2026-11-06', DEFAULT_SETTINGS, input({ quotes: [...quotes].reverse(), reads: [...reads].reverse() }));
    expect(ids(b.quotes)).toEqual(ids(a.quotes));
    expect(b.oneMin).toEqual(a.oneMin);
  });

  it('a different date gives a different deck', () => {
    const a = planToday('2026-11-06', DEFAULT_SETTINGS, input());
    const b = planToday('2026-11-07', DEFAULT_SETTINGS, input());
    expect(ids(b.quotes)).not.toEqual(ids(a.quotes));
  });

  it('caps the deck at deckSize', () => {
    expect(planToday('2026-11-06', DEFAULT_SETTINGS, input()).quotes).toHaveLength(10);
    expect(planToday('2026-11-06', { ...DEFAULT_SETTINGS, deckSize: 4 }, input()).quotes).toHaveLength(4);
  });

  it('no quote repeats within 14 days over a simulated run', () => {
    const shown = new Map<string, string>(); // quote id -> last date shown
    let date = '2026-11-01';
    for (let day = 0; day < 60; day++) {
      const since = addDays(date, -NO_REPEAT_DAYS);
      const recentQuoteIds = [...shown].filter(([, d]) => d >= since && d < date).map(([id]) => id);
      const plan = planToday(date, DEFAULT_SETTINGS, input({ recentQuoteIds }));
      for (const q of plan.quotes) {
        const last = shown.get(q.id);
        if (last) expect(last < since).toBe(true);
        shown.set(q.id, date);
      }
      date = addDays(date, 1);
    }
  });

  it('gives a smaller deck rather than repeating', () => {
    const plan = planToday('2026-11-06', DEFAULT_SETTINGS, input({ recentQuoteIds: ids(quotes.slice(0, 35)) }));
    expect(plan.quotes).toHaveLength(5);
    expect(plan.quotes.every((q) => !quotes.slice(0, 35).includes(q))).toBe(true);
  });

  it('picks unseen reads by length, or none', () => {
    const plan = planToday('2026-11-06', DEFAULT_SETTINGS, input({ seenReadIds: ['r1'] }));
    expect(plan.oneMin?.id).toBe('r2');
    expect(plan.fiveMin?.id).toBe('r5');
    const none = planToday('2026-11-06', DEFAULT_SETTINGS, input({ seenReadIds: ['r1', 'r2', 'r5'] }));
    expect(none.oneMin).toBeNull();
    expect(none.fiveMin).toBeNull();
  });

  it('recall takes due cards, oldest first, capped', () => {
    const plan = planToday('2026-11-06', DEFAULT_SETTINGS, input());
    expect(plan.recall.map((c) => c.id)).toEqual([2, 4, 3]);
    expect(planToday('2026-11-06', { ...DEFAULT_SETTINGS, recallCap: 99 }, input()).recall).toHaveLength(4);
    expect(planToday('2026-11-06', { ...DEFAULT_SETTINGS, recallCap: 0 }, input()).recall).toHaveLength(0);
  });
});

describe('checked quotes get a share of the deck', () => {
  const mix = (checked: number, unchecked: number) => [
    ...Array.from({ length: checked }, (_, i) => ({ id: `c${i}`, status: 'verified' })),
    ...Array.from({ length: unchecked }, (_, i) => ({ id: `u${i}`, status: 'unchecked' })),
  ];
  const count = (qs: { id: string }[], p: string) => qs.filter((q) => q.id.startsWith(p)).length;

  it('takes half from each when both are plentiful', () => {
    const plan = planToday('2026-11-06', DEFAULT_SETTINGS, input({ quotes: mix(30, 500) }));
    expect(plan.quotes).toHaveLength(10);
    expect(count(plan.quotes, 'c')).toBe(5);
  });

  it('fills from checked when unchecked run short, and the other way round', () => {
    const a = planToday('2026-11-06', DEFAULT_SETTINGS, input({ quotes: mix(20, 2) }));
    expect([count(a.quotes, 'c'), count(a.quotes, 'u')]).toEqual([8, 2]);
    const b = planToday('2026-11-06', DEFAULT_SETTINGS, input({ quotes: mix(3, 50) }));
    expect([count(b.quotes, 'c'), count(b.quotes, 'u')]).toEqual([3, 7]);
  });

  it('stays deterministic for the same date', () => {
    const q = mix(30, 500);
    expect(ids(planToday('2026-11-06', DEFAULT_SETTINGS, input({ quotes: q })).quotes)).toEqual(
      ids(planToday('2026-11-06', DEFAULT_SETTINGS, input({ quotes: [...q].reverse() })).quotes),
    );
  });
});
