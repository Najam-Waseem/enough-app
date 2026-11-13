import { CHANNELS, parseYouTubeFeed, VIDEO_STALE_MS } from '@/core/video';
import { exclusive, getDb } from './db';

// The video fetcher, one of the app's network uses (Najam, 12 Nov 2026). Runs when the app opens, at most every
// 12 hours, and stores what it finds so the Watch row works from the cache.
const FETCHED_KEY = 'videos_fetched_at';
const KEEP_MS = 45 * 24 * 60 * 60 * 1000;
const UA = 'Enough/1.0 (personal reader app; one fetch every 12 hours)';
// shortcut: the "UULF" uploads playlist (long videos, no Shorts) is not documented by YouTube; if it stops answering,
// the channel's normal feed is used, which is mostly Shorts for some channels.
const feedUrls = (channelId: string) => [
  `https://www.youtube.com/feeds/videos.xml?playlist_id=UULF${channelId.slice(2)}`,
  `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`,
];

async function fetchText(url: string): Promise<string | null> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15_000);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: ctl.signal });
    return res.ok ? await res.text() : null;
  } finally {
    clearTimeout(timer);
  }
}

// Returns how many new videos were stored, or null when skipped (fresh) or offline.
export async function refreshVideos(force = false): Promise<number | null> {
  const db = await getDb();
  const last = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', FETCHED_KEY);
  if (!force && last && Date.now() - Number(last.value) < VIDEO_STALE_MS) return null;

  let added = 0;
  let reached = 0;
  for (const ch of CHANNELS) {
    try {
      let xml: string | null = null;
      for (const url of feedUrls(ch.id)) if (!xml) xml = await fetchText(url);
      if (!xml) continue;
      const now = Date.now();
      await exclusive(db, async (tx) => {
        for (const v of parseYouTubeFeed(xml!)) {
          const r = await tx.runAsync(
            'INSERT OR IGNORE INTO videos (id, channel_id, title, published_at, fetched_at) VALUES (?, ?, ?, ?, ?)',
            v.id, v.channelId, v.title, v.publishedAt, now,
          );
          added += r.changes;
        }
      });
      reached++; // counted only once saved, so a failed save is tried again next time
    } catch {
      // offline or a bad feed: the other channels still count, and stored videos keep working
    }
  }
  if (reached === 0) return null;
  await db.runAsync('DELETE FROM videos WHERE fetched_at < ? AND id NOT IN (SELECT video_id FROM video_days)', Date.now() - KEEP_MS);
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', FETCHED_KEY, String(Date.now()));
  return added;
}
