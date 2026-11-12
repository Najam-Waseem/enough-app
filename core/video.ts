// The day's video: one a day from a few channels, 15 to 20 minutes long (Najam, 12 Nov 2026).
// YouTube's channel feeds carry no length, so the player measures it before anything plays (see app/watch.tsx).

export type Channel = { id: string; name: string };
export type FeedVideo = { id: string; channelId: string; title: string; publishedAt: number | null };
export type StoredVideo = FeedVideo & { seconds: number | null; embeddable: boolean };

// Checked with curl on 12 Nov 2026: each handle's canonical channel id, and its feed had items.
export const CHANNELS: Channel[] = [
  { id: 'UCkUaT0T03TJvafYkfATM2Ag', name: 'Daily Stoic' },
  { id: 'UCybBViio_TH_uiFFDJuz5tg', name: 'Einzelgänger' },
  { id: 'UC-tLyAaPbRZiYrOJxAGB7dQ', name: 'Pursuit of Wonder' },
  { id: 'UCiRiQGCHGjDLT9FQXFW0I3A', name: 'Academy of Ideas' },
  { id: 'UC7IcJI8PUf5Z3zKxnZvTBog', name: 'The School of Life' },
  { id: 'UCMmaBzfCCwZ2KqaBJjkj0fw', name: 'Kings and Generals' },
  { id: 'UC3vHW2h22WE-pNi5WJtRIjg', name: 'Yaqeen Institute' },
  { id: 'UCDETFHKteb-C_EaXmRKvP4w', name: 'Sisyphus 55' },
  { id: 'UCtUId5WFnN82GdDy7DgaQ7w', name: 'Better Ideas' },
  { id: 'UCoOae5nYA7VqaXzerajD0lg', name: 'Ali Abdaal' },
];

// "Around 15 to 20 minutes": a minute of slack on each side.
export const MIN_SECONDS = 14 * 60;
export const MAX_SECONDS = 21 * 60;
export const VIDEO_FRESH_MS = 30 * 24 * 60 * 60 * 1000;
export const VIDEO_STALE_MS = 12 * 60 * 60 * 1000;

// Names from the app's own quotes and books. A title that mentions one is picked first.
const FIGURES = /marcus aurelius|seneca|epictetus|stoic|socrates|plato|rumi|ghazali|ibn khaldun|ibn battuta|hafiz|sa'?di|thoreau|emerson|franklin|douglass|lincoln|confucius/i;

export const lengthFits = (seconds: number) => seconds >= MIN_SECONDS && seconds <= MAX_SECONDS;

// YouTube's Atom feed for one channel. Shorts are dropped here, before the player ever loads them.
export function parseYouTubeFeed(xml: string): FeedVideo[] {
  const out: FeedVideo[] = [];
  for (const e of xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? []) {
    const id = /<yt:videoId>([^<]+)<\/yt:videoId>/.exec(e)?.[1];
    const channelId = /<yt:channelId>([^<]+)<\/yt:channelId>/.exec(e)?.[1];
    const title = /<title>([^<]*)<\/title>/.exec(e)?.[1];
    const link = /<link rel="alternate" href="([^"]+)"/.exec(e)?.[1] ?? '';
    if (!id || !channelId || !title || link.includes('/shorts/')) continue;
    const published = Date.parse(/<published>([^<]+)<\/published>/.exec(e)?.[1] ?? ''); // ISO 8601, which every engine parses
    out.push({ id, channelId, title: decodeXml(title), publishedAt: Number.isNaN(published) ? null : published });
  }
  return out;
}
function decodeXml(s: string): string {
  return s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

// Candidates in the order to try them: never shown before, not known to be the wrong length or blocked,
// from the last 30 days; titles naming one of the app's figures first, then the newest. Deterministic.
export function videoCandidates(videos: StoredVideo[], shownIds: Set<string>, now: number): StoredVideo[] {
  return videos
    .filter((v) => !shownIds.has(v.id) && v.embeddable && (v.seconds === null || lengthFits(v.seconds)))
    .filter((v) => now - (v.publishedAt ?? 0) <= VIDEO_FRESH_MS)
    .sort((a, b) => Number(FIGURES.test(b.title)) - Number(FIGURES.test(a.title)) || (b.publishedAt ?? 0) - (a.publishedAt ?? 0) || a.id.localeCompare(b.id));
}
