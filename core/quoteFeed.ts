export type FeedQuote = { id: string; text: string; author: string };

const MIN_WORDS = 3;
const MAX_WORDS = 60; // docs/content-spec.md hard max

// A third-party feed is untrusted: keep well-formed quotes of a sensible length, drop repeats.
export function parseFeed(json: unknown): FeedQuote[] {
  const list = (json as { quotes?: unknown } | null)?.quotes;
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: FeedQuote[] = [];
  for (const item of list) {
    const { id, quote, author } = (item ?? {}) as Record<string, unknown>;
    if (typeof id !== 'number' || typeof quote !== 'string' || typeof author !== 'string') continue;
    const text = quote.trim();
    const who = author.trim();
    const words = text.split(/\s+/).length;
    if (!who || words < MIN_WORDS || words > MAX_WORDS || seen.has(text)) continue;
    seen.add(text);
    out.push({ id: `f${id}`, text, author: who });
  }
  return out;
}
