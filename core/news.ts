// News edition (R19): a few feeds, fetched at most twice a day, and one fixed edition of up to five items a day.

export type Topic = 'ai' | 'economy';
export type Feed = { id: string; url: string; source: string; topic: Topic };
export type FeedItem = { id: string; title: string; link: string; snippet: string | null; publishedAt: number | null };
export type StoredItem = FeedItem & { feedId: string; source: string; topic: Topic; fetchedAt: number };

// The balanced set Najam chose on 11 Nov 2026, all checked with curl that day.
export const FEEDS: Feed[] = [
  { id: 'techreview', url: 'https://www.technologyreview.com/feed/', source: 'MIT Technology Review', topic: 'ai' },
  { id: 'ars', url: 'https://feeds.arstechnica.com/arstechnica/index', source: 'Ars Technica', topic: 'ai' },
  { id: 'hn100', url: 'https://hnrss.org/frontpage?points=100', source: 'Hacker News', topic: 'ai' },
  { id: 'importai', url: 'https://importai.substack.com/feed', source: 'Import AI', topic: 'ai' },
  { id: 'dawn', url: 'https://www.dawn.com/feeds/business', source: 'Dawn', topic: 'economy' },
  { id: 'brecorder', url: 'https://www.brecorder.com/feeds/latest-news', source: 'Business Recorder', topic: 'economy' },
  { id: 'bbcbiz', url: 'https://feeds.bbci.co.uk/news/business/rss.xml', source: 'BBC News', topic: 'economy' },
  { id: 'guardianecon', url: 'https://www.theguardian.com/business/economics/rss', source: 'The Guardian', topic: 'economy' },
];

export const EDITION_CAP: Record<Topic, number> = { ai: 3, economy: 2 };
export const NEWS_STALE_MS = 12 * 60 * 60 * 1000;
export const NEWS_FRESH_MS = 48 * 60 * 60 * 1000; // an edition only takes items from the last two days
export const SNIPPET_MAX = 200;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
function decode(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}
const unwrap = (s: string) => s.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1');
// Plain text from a feed field: CDATA and entities undone, tags removed, spaces closed up.
function plain(raw: string): string {
  return decode(decode(unwrap(raw)).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}
function field(item: string, tag: string): string | null {
  const m = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`).exec(item);
  return m ? m[1] : null;
}

// The feed's own description, cut at a word near SNIPPET_MAX. Link lists (Hacker News) are not a description.
export function snippetOf(raw: string | null): string | null {
  if (!raw) return null;
  const s = plain(raw);
  if (s.length < 20 || /^Article URL:/i.test(s)) return null;
  if (s.length <= SNIPPET_MAX) return s;
  const cut = s.slice(0, SNIPPET_MAX);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), SNIPPET_MAX - 40)).replace(/[\s,;:.–—-]+$/, '')}…`;
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
// RSS dates are RFC 822 ("Tue, 10 Nov 2026 13:10:00 +0000"), parsed here so it does not depend on the JS engine.
export function parseRssDate(s: string | null): number | null {
  const m = s && /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([+-]\d{4}|GMT|UTC?|Z)?/.exec(s);
  if (!m) return null;
  const month = MONTHS.indexOf(m[2].toLowerCase());
  if (month < 0) return null;
  let t = Date.UTC(Number(m[3]), month, Number(m[1]), Number(m[4]), Number(m[5]), Number(m[6] ?? 0));
  if (m[7] && /^[+-]/.test(m[7])) {
    const sign = m[7][0] === '-' ? -1 : 1;
    t -= sign * (Number(m[7].slice(1, 3)) * 60 + Number(m[7].slice(3, 5))) * 60_000;
  }
  return t;
}

// RSS 2.0 items: title, link, description and date. Items without a title or an http link are dropped.
export function parseRss(xml: string): FeedItem[] {
  const out: FeedItem[] = [];
  for (const item of xml.match(/<item[\s>][\s\S]*?<\/item>/g) ?? []) {
    const title = plain(field(item, 'title') ?? '');
    const link = decode(unwrap(field(item, 'link') ?? '')).trim();
    if (!title || !/^https?:\/\//.test(link)) continue;
    out.push({ id: link, title, link, snippet: snippetOf(field(item, 'description')), publishedAt: parseRssDate(field(item, 'pubDate')) });
  }
  return out;
}

// Today's edition: newest first within each topic, taking sources in turn so one outlet cannot fill it.
// Items from an earlier edition never come back. Same items and date give the same edition.
export function compileEdition(items: StoredItem[], shownIds: Set<string>, now: number): StoredItem[] {
  const fresh = items.filter((i) => !shownIds.has(i.id) && now - (i.publishedAt ?? i.fetchedAt) <= NEWS_FRESH_MS);
  const when = (i: StoredItem) => i.publishedAt ?? i.fetchedAt;
  const edition: StoredItem[] = [];
  for (const topic of ['ai', 'economy'] as Topic[]) {
    const bySource = new Map<string, StoredItem[]>();
    for (const i of fresh.filter((x) => x.topic === topic).sort((a, b) => when(b) - when(a) || a.id.localeCompare(b.id)))
      bySource.set(i.feedId, [...(bySource.get(i.feedId) ?? []), i]);
    // Sources in the order of their newest item.
    const queues = [...bySource.values()];
    const picked: StoredItem[] = [];
    for (let round = 0; picked.length < EDITION_CAP[topic] && queues.some((q) => q.length > round); round++)
      for (const q of queues) if (q[round] && picked.length < EDITION_CAP[topic]) picked.push(q[round]);
    edition.push(...picked);
  }
  return edition;
}
