import { parseFeed } from '@/core/quoteFeed';
import { getDb } from './db';

// shortcut: one free public feed (DummyJSON); it may change or vanish, and the cache keeps working. Find a second source.
const FEED_URL = 'https://dummyjson.com/quotes?limit=0';
const STALE_MS = 7 * 24 * 60 * 60 * 1000;
const FETCHED_KEY = 'quotes_fetched_at';

export async function libraryInfo(): Promise<{ count: number; fetchedAt: number | null }> {
  const db = await getDb();
  const n = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM quotes');
  const f = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', FETCHED_KEY);
  return { count: n?.n ?? 0, fetchedAt: f ? Number(f.value) : null };
}

// Adds new quotes from the feed. Returns how many were added, or null when skipped (fresh) or offline.
export async function refreshQuoteFeed(force = false): Promise<number | null> {
  const { fetchedAt } = await libraryInfo();
  if (!force && fetchedAt && Date.now() - fetchedAt < STALE_MS) return null;

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15_000);
  try {
    const res = await fetch(FEED_URL, { signal: ctl.signal });
    if (!res.ok) return null;
    const quotes = parseFeed(await res.json());
    if (quotes.length === 0) return null;

    const db = await getDb();
    let added = 0;
    await db.withExclusiveTransactionAsync(async (tx) => {
      for (const q of quotes) {
        const r = await tx.runAsync(
          `INSERT INTO quotes (id, text, author, work_id, locator, translator, edition_year, categories, status, verified_against, license)
           SELECT ?, ?, ?, NULL, 'none', NULL, NULL, '["feed"]', 'unchecked', 'dummyjson.com/quotes', 'third-party feed, not checked'
           WHERE NOT EXISTS (SELECT 1 FROM quotes WHERE id = ? OR text = ?)`,
          q.id, q.text, q.author, q.id, q.text,
        );
        added += r.changes;
      }
      await tx.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', FETCHED_KEY, String(Date.now()));
    });
    return added;
  } catch {
    return null; // offline or timed out: the saved library keeps working
  } finally {
    clearTimeout(timer);
  }
}
