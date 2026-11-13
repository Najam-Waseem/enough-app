import { FEEDS, NEWS_STALE_MS, parseRss } from '@/core/news';
import { exclusive, getDb } from './db';

// The news fetcher (v1.2), one of the app's two network uses. It runs when the app opens, at most every 12 hours,
// asks each feed only for what changed (ETag, Last-Modified) and stores the items, so the edition works offline.
const FETCHED_KEY = 'news_fetched_at';
const KEEP_MS = 14 * 24 * 60 * 60 * 1000;
const USER_AGENT = 'Enough/1.0 (personal reader app; one fetch every 12 hours)';

// Returns how many new items were stored, or null when skipped (fresh) or offline.
export async function refreshNews(force = false): Promise<number | null> {
  const db = await getDb();
  const last = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', FETCHED_KEY);
  if (!force && last && Date.now() - Number(last.value) < NEWS_STALE_MS) return null;

  for (const f of FEEDS)
    await db.runAsync(
      `INSERT INTO feeds (id, url, source, topic) VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET url = excluded.url, source = excluded.source, topic = excluded.topic`,
      f.id, f.url, f.source, f.topic,
    );
  const feeds = await db.getAllAsync<{ id: string; url: string; etag: string | null; last_modified: string | null }>(
    'SELECT id, url, etag, last_modified FROM feeds',
  );

  let added = 0;
  let reached = 0;
  for (const f of feeds) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15_000);
    try {
      const headers: Record<string, string> = { 'User-Agent': USER_AGENT };
      if (f.etag) headers['If-None-Match'] = f.etag;
      if (f.last_modified) headers['If-Modified-Since'] = f.last_modified;
      const res = await fetch(f.url, { headers, signal: ctl.signal });
      if (res.status === 304) {
        await db.runAsync('UPDATE feeds SET fetched_at = ? WHERE id = ?', Date.now(), f.id);
        reached++;
        continue;
      }
      if (!res.ok) continue;
      const items = parseRss(await res.text());
      const now = Date.now();
      await exclusive(db, async (tx) => {
        for (const i of items) {
          const r = await tx.runAsync(
            'INSERT OR IGNORE INTO digest_items (id, feed_id, title, link, snippet, published_at, fetched_at) VALUES (?,?,?,?,?,?,?)',
            i.id, f.id, i.title, i.link, i.snippet, i.publishedAt, now,
          );
          added += r.changes;
        }
        await tx.runAsync('UPDATE feeds SET etag = ?, last_modified = ?, fetched_at = ? WHERE id = ?', res.headers.get('etag'), res.headers.get('last-modified'), now, f.id);
      });
      reached++; // counted only once saved, so a failed save is tried again next time
    } catch {
      // offline, timed out or a bad feed: the others still count, and stored items keep working
    } finally {
      clearTimeout(timer);
    }
  }
  if (reached === 0) return null;
  // Old items go, unless an edition showed them.
  await db.runAsync('DELETE FROM digest_items WHERE fetched_at < ? AND id NOT IN (SELECT item_id FROM news_editions)', Date.now() - KEEP_MS);
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', FETCHED_KEY, String(Date.now()));
  return added;
}
