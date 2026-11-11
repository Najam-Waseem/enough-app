import { compileEdition, NEWS_FRESH_MS, type StoredItem } from '@/core/news';
import { getDb } from '../db';

type Row = { id: string; feed_id: string; source: string; topic: 'ai' | 'economy'; title: string; link: string; snippet: string | null; published_at: number | null; fetched_at: number };
const toItem = (r: Row): StoredItem => ({
  id: r.id, feedId: r.feed_id, source: r.source, topic: r.topic, title: r.title, link: r.link, snippet: r.snippet, publishedAt: r.published_at, fetchedAt: r.fetched_at,
});
const SELECT = `SELECT d.id, d.feed_id, f.source, f.topic, d.title, d.link, d.snippet, d.published_at, d.fetched_at
  FROM digest_items d JOIN feeds f ON f.id = d.feed_id`;

// The day's edition. Compiled the first time it is asked for once there are items, then fixed for the day.
export async function editionFor(date: string): Promise<StoredItem[]> {
  const db = await getDb();
  const saved = await db.getAllAsync<Row>(`${SELECT} JOIN news_editions e ON e.item_id = d.id WHERE e.date = ? ORDER BY e.position`, date);
  if (saved.length > 0) return saved.map(toItem);

  const now = Date.now();
  const recent = await db.getAllAsync<Row>(`${SELECT} WHERE COALESCE(d.published_at, d.fetched_at) >= ?`, now - NEWS_FRESH_MS);
  const shown = await db.getAllAsync<{ item_id: string }>('SELECT item_id FROM news_editions');
  const edition = compileEdition(recent.map(toItem), new Set(shown.map((s) => s.item_id)), now);
  if (edition.length === 0) return [];
  await db.withExclusiveTransactionAsync(async (tx) => {
    for (const [i, item] of edition.entries())
      await tx.runAsync('INSERT OR IGNORE INTO news_editions (date, item_id, position) VALUES (?, ?, ?)', date, item.id, i);
  });
  return edition;
}
