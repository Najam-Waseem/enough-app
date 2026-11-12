import { parseFeed, parseZenFeed, type FeedQuote } from '@/core/quoteFeed';
import { getDb } from './db';

// Two free public feeds, so the library keeps growing if one changes or goes away. Both show as Unverified.
// ZenQuotes asks for attribution with a link when used without a key; Settings shows it under Quote library.
const SOURCES: { url: string; parse: (json: unknown) => FeedQuote[]; site: string; license: string }[] = [
  { url: 'https://dummyjson.com/quotes?limit=0', parse: parseFeed, site: 'dummyjson.com/quotes', license: 'third-party feed, not checked' },
  { url: 'https://zenquotes.io/api/quotes', parse: parseZenFeed, site: 'zenquotes.io', license: 'third-party feed (ZenQuotes API, attribution shown in Settings), not checked' },
];
const STALE_MS = 7 * 24 * 60 * 60 * 1000;
const FETCHED_KEY = 'quotes_fetched_at';

export async function libraryInfo(): Promise<{ count: number; fetchedAt: number | null }> {
  const db = await getDb();
  const n = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM quotes');
  const f = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', FETCHED_KEY);
  return { count: n?.n ?? 0, fetchedAt: f ? Number(f.value) : null };
}

async function fetchJson(url: string): Promise<unknown | null> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15_000);
  try {
    const res = await fetch(url, { signal: ctl.signal });
    return res.ok ? await res.json() : null;
  } catch {
    return null; // offline, timed out or not JSON
  } finally {
    clearTimeout(timer);
  }
}

// Adds new quotes from the feeds. Returns how many were added, or null when skipped (fresh) or every feed failed.
export async function refreshQuoteFeed(force = false): Promise<number | null> {
  const { fetchedAt } = await libraryInfo();
  if (!force && fetchedAt && Date.now() - fetchedAt < STALE_MS) return null;

  const db = await getDb();
  let added = 0;
  let reached = 0;
  for (const s of SOURCES) {
    const quotes = s.parse(await fetchJson(s.url));
    if (quotes.length === 0) continue;
    reached++;
    await db.withExclusiveTransactionAsync(async (tx) => {
      for (const q of quotes) {
        const r = await tx.runAsync(
          `INSERT INTO quotes (id, text, author, work_id, locator, translator, edition_year, categories, status, verified_against, license)
           SELECT ?, ?, ?, NULL, 'none', NULL, NULL, '["feed"]', 'unchecked', ?, ?
           WHERE NOT EXISTS (SELECT 1 FROM quotes WHERE id = ? OR text = ?)`,
          q.id, q.text, q.author, s.site, s.license, q.id, q.text,
        );
        added += r.changes;
      }
    });
  }
  if (reached === 0) return null; // the saved library keeps working
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', FETCHED_KEY, String(Date.now()));
  return added;
}
