import { CHANNELS, videoCandidates, type StoredVideo } from '@/core/video';
import { getDb } from '../db';

export type DayVideo = StoredVideo & { channel: string; done: boolean };
type Row = { id: string; channel_id: string; title: string; published_at: number | null; seconds: number | null; embeddable: number };
const toVideo = (r: Row): StoredVideo => ({ id: r.id, channelId: r.channel_id, title: r.title, publishedAt: r.published_at, seconds: r.seconds, embeddable: r.embeddable === 1 });
const channelName = (id: string) => CHANNELS.find((c) => c.id === id)?.name ?? 'YouTube';

// The video fixed for `date`, once the player has confirmed one fits.
export async function videoFor(date: string): Promise<DayVideo | null> {
  const db = await getDb();
  const r = await db.getFirstAsync<Row & { done: number }>(
    'SELECT v.*, d.done FROM video_days d JOIN videos v ON v.id = d.video_id WHERE d.date = ?', date,
  );
  return r ? { ...toVideo(r), channel: channelName(r.channel_id), done: r.done === 1 } : null;
}

// Videos still to try today, best first. Empty when nothing recent is left.
export async function videoCandidatesNow(): Promise<(StoredVideo & { channel: string })[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Row>('SELECT id, channel_id, title, published_at, seconds, embeddable FROM videos');
  const shown = await db.getAllAsync<{ video_id: string }>('SELECT video_id FROM video_days');
  return videoCandidates(rows.map(toVideo), new Set(shown.map((s) => s.video_id)), Date.now()).map((v) => ({ ...v, channel: channelName(v.channelId) }));
}

// What the player found out: the length, or that YouTube would not play it inside the app.
export async function recordLength(id: string, seconds: number) {
  const db = await getDb();
  await db.runAsync('UPDATE videos SET seconds = ? WHERE id = ?', Math.round(seconds), id);
}
export async function recordBlocked(id: string) {
  const db = await getDb();
  await db.runAsync('UPDATE videos SET embeddable = 0 WHERE id = ?', id);
}

export async function fixVideo(date: string, id: string) {
  const db = await getDb();
  await db.runAsync('INSERT OR IGNORE INTO video_days (date, video_id) VALUES (?, ?)', date, id);
}
export async function markWatched(date: string) {
  const db = await getDb();
  await db.runAsync('UPDATE video_days SET done = 1 WHERE date = ?', date);
}
