import { lengthFits, parseYouTubeFeed, videoCandidates, type StoredVideo } from './video';

// Entry shape copied from a real channel feed on 12 Nov 2026 (shortened).
const FEED = `<feed><entry>
  <id>yt:video:rsOiZE19RVo</id><yt:videoId>rsOiZE19RVo</yt:videoId><yt:channelId>UC_x5XG1OV2P6uZZ5FSM9Ttw</yt:channelId>
  <title>Seneca &amp; the art of time</title><link rel="alternate" href="https://www.youtube.com/watch?v=rsOiZE19RVo"/>
  <published>2026-10-29T20:00:20+00:00</published>
</entry><entry>
  <yt:videoId>short1</yt:videoId><yt:channelId>UC1</yt:channelId><title>A short</title>
  <link rel="alternate" href="https://www.youtube.com/shorts/short1"/><published>2026-10-30T10:00:00+00:00</published>
</entry></feed>`;

test('reads id, channel, title and date; drops Shorts', () => {
  const v = parseYouTubeFeed(FEED);
  expect(v).toHaveLength(1);
  expect(v[0]).toEqual({ id: 'rsOiZE19RVo', channelId: 'UC_x5XG1OV2P6uZZ5FSM9Ttw', title: 'Seneca & the art of time', publishedAt: Date.UTC(2026, 9, 29, 20, 0, 20) });
});

test('length: around 15 to 20 minutes', () => {
  expect(lengthFits(13 * 60)).toBe(false);
  expect(lengthFits(15 * 60)).toBe(true);
  expect(lengthFits(21 * 60)).toBe(true);
  expect(lengthFits(25 * 60)).toBe(false);
});

const now = Date.UTC(2026, 10, 12);
const day = 86_400_000;
const v = (id: string, title: string, daysAgo: number, seconds: number | null = null, embeddable = true): StoredVideo => ({
  id, channelId: 'c', title, publishedAt: now - daysAgo * day, seconds, embeddable,
});

test('candidates: figures first, then newest; shown, wrong length, blocked and old ones left out', () => {
  const list = [
    v('new', 'How to focus', 1), v('older', 'Morning habits', 5), v('stoic', 'What Marcus Aurelius knew', 9),
    v('seen', 'Seneca on anger', 2), v('long', 'Epictetus, the full story', 3, 45 * 60), v('blocked', 'Rumi', 3, null, false), v('old', 'Seneca', 40),
  ];
  expect(videoCandidates(list, new Set(['seen']), now).map((x) => x.id)).toEqual(['stoic', 'new', 'older']);
});
