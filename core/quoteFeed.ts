export type FeedQuote = { id: string; text: string; author: string };

const MIN_WORDS = 3;
const MAX_WORDS = 60; // docs/content-spec.md hard max

// A third-party feed is untrusted: keep well-formed quotes of a sensible length, drop repeats.
function keep(items: { id: string; quote: unknown; author: unknown }[]): FeedQuote[] {
  const seen = new Set<string>();
  const out: FeedQuote[] = [];
  for (const { id, quote, author } of items) {
    if (typeof quote !== 'string' || typeof author !== 'string') continue;
    const text = quote.trim();
    const who = author.trim();
    const words = text.split(/\s+/).length;
    if (!who || words < MIN_WORDS || words > MAX_WORDS || seen.has(text)) continue;
    seen.add(text);
    out.push({ id, text, author: who });
  }
  const fixed = fixCase(out.map((q) => q.text));
  return out.map((q, i) => ({ ...q, text: fixed[i] }));
}

type Raw = Record<string, unknown> | null | undefined;

// DummyJSON: { quotes: [{ id, quote, author }] }.
export function parseFeed(json: unknown): FeedQuote[] {
  const list = (json as { quotes?: unknown } | null)?.quotes;
  if (!Array.isArray(list)) return [];
  return keep((list as Raw[]).filter((i) => typeof i?.id === 'number').map((i) => ({ id: `f${i!.id}`, quote: i!.quote, author: i!.author })));
}

// ZenQuotes: [{ q, a }] with no id, so the id is a hash of the text and the same quote always gets the same one.
// Its "Too many requests" notice arrives as a quote by "zenquotes.io", which is dropped.
export function parseZenFeed(json: unknown): FeedQuote[] {
  if (!Array.isArray(json)) return [];
  return keep(
    (json as Raw[])
      .filter((i) => typeof i?.q === 'string' && i.a !== 'zenquotes.io')
      .map((i) => ({ id: `z${hash((i!.q as string).trim())}`, quote: i!.q, author: i!.a })),
  );
}

// FNV-1a, 32 bits, in base 36: short and stable.
function hash(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}

const WORD = /[A-Za-z][A-Za-z']*/g;
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

function startsSentence(text: string, index: number): boolean {
  const before = text.slice(0, index).replace(/[\s"'(\-–—]+$/, '');
  return before === '' || /[.!?]$/.test(before);
}

// Always capitalised. Found by scanning the real feed for names that only appeared in Title Case quotes.
const KNOWN_NAMES = [
  'god', 'allah', 'lord', 'jesus', 'christ', 'christian', 'christians', 'christianity', 'islam', 'muslim', 'muslims',
  'bible', 'quran', 'buddha', 'jew', 'jews', 'jewish', 'european', 'american', 'americans', 'america', 'english',
  'irish', 'british', 'french', 'german', 'greek', 'roman', 'indian', 'india', 'chinese',
];

// Title Case: nearly every word of four letters or more starts with a capital.
function isTitleCase(text: string): boolean {
  const words = (text.match(WORD) ?? []).filter((w) => w.length >= 4);
  return words.length >= 3 && words.filter((w) => /^[A-Z]/.test(w)).length / words.length >= 0.8;
}

// The feed has some quotes in Title Case. Convert those to sentence case, and leave the rest alone.
// shortcut: names are learned from the other quotes (words they capitalise mid-sentence, like God or India),
// so a name that only appears in Title Case quotes is lowercased. Fix by hand if one shows up.
export function fixCase(texts: string[]): string[] {
  // A word is a name when the other quotes capitalise it at least twice, and 90% of the time, mid-sentence.
  const caps = new Map<string, number>();
  const lows = new Map<string, number>();
  for (const t of texts) {
    if (isTitleCase(t)) continue;
    t.replace(WORD, (w, i: number) => {
      const base = w.split("'")[0];
      if (base === 'I' || startsSentence(t, i)) return w;
      const m = /^[A-Z]/.test(base) ? caps : lows;
      m.set(base.toLowerCase(), (m.get(base.toLowerCase()) ?? 0) + 1);
      return w;
    });
  }
  const proper = new Set<string>(KNOWN_NAMES);
  for (const [k, n] of caps) if (n >= 2 && n / (n + (lows.get(k) ?? 0)) >= 0.9) proper.add(k);

  return texts.map((t) =>
    !isTitleCase(t)
      ? t
      : t.replace(WORD, (w, i: number) => {
          const [base, ...rest] = w.split("'");
          const tail = rest.length ? "'" + rest.join("'").toLowerCase() : '';
          if (base === 'I' || (base.length > 1 && base === base.toUpperCase())) return base + tail;
          if (proper.has(base.toLowerCase())) return cap(base) + tail;
          return (startsSentence(t, i) ? cap(base) : base.toLowerCase()) + tail;
        }),
  );
}
