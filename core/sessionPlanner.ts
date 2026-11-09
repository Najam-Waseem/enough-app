// Builds today's finite set. Same date + settings + inputs always give the same plan.

// curatedShare: how much of the quote deck comes from hand-picked quotes (the rest comes from the feed).
export type Settings = { deckSize: number; recallCap: number; curatedShare: number };
export const DEFAULT_SETTINGS: Settings = { deckSize: 10, recallCap: 3, curatedShare: 0.5 };
export const RECALL_CAP_MAX = 10;
export const NO_REPEAT_DAYS = 14;

type HasId = { id: string };
// feed: came from the public feed (SQLite gives 0 or 1). Everything else is hand-picked.
type QuoteLike = HasId & { feed?: boolean | number };
type ReadLike = HasId & { duration_min: number };
type CardLike = { id: number; due: string };

export type PlanInput<Q extends QuoteLike, R extends ReadLike, C extends CardLike> = {
  quotes: Q[]; // quotes allowed in the deck
  recentQuoteIds: string[]; // shown in the NO_REPEAT_DAYS before today (not today)
  reads: R[];
  seenReadIds: string[]; // finished before today
  cards: C[]; // recall cards, not retired
};

export type Plan<Q, R, C> = { date: string; quotes: Q[]; oneMin: R | null; fiveMin: R | null; recall: C[] };

export function planToday<Q extends QuoteLike, R extends ReadLike, C extends CardLike>(
  date: string,
  s: Settings,
  input: PlanInput<Q, R, C>,
): Plan<Q, R, C> {
  const rng = seeded(date);
  const recent = new Set(input.recentQuoteIds);
  const fresh = byId(input.quotes).filter((q) => !recent.has(q.id));
  // A smaller deck beats a repeat: the no-repeat rule is settled.
  const size = Math.max(0, s.deckSize);
  const curated = shuffle(fresh.filter((q) => !q.feed), rng);
  const feed = shuffle(fresh.filter((q) => !!q.feed), rng);
  const takeCurated = Math.min(curated.length, Math.max(Math.ceil(size * Math.min(1, Math.max(0, s.curatedShare))), size - feed.length));
  const quotes = shuffle([...curated.slice(0, takeCurated), ...feed.slice(0, size - takeCurated)], rng);

  const seen = new Set(input.seenReadIds);
  const unseen = byId(input.reads).filter((r) => !seen.has(r.id));
  const pick = (min: number) => shuffle(unseen.filter((r) => r.duration_min === min), rng)[0] ?? null;
  const oneMin = pick(1);
  const fiveMin = pick(5);

  const cap = Math.min(Math.max(0, s.recallCap), RECALL_CAP_MAX);
  const recall = input.cards
    .filter((c) => c.due <= date)
    .sort((a, b) => (a.due === b.due ? a.id - b.id : a.due < b.due ? -1 : 1))
    .slice(0, cap);

  return { date, quotes, oneMin, fiveMin, recall };
}

// Input order must not change the plan.
function byId<T extends HasId>(xs: T[]): T[] {
  return [...xs].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

function shuffle<T>(xs: T[], rng: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// FNV-1a hash of the date seeds mulberry32.
function seeded(key: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  let t = h >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
