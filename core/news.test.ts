import { compileEdition, parseRss, parseRssDate, snippetOf, type StoredItem } from './news';

// Item shapes copied from the real feeds on 11 Nov 2026 (shortened).
const TECHREVIEW = `<rss version="2.0"><channel><item>
  <title>The Download: Pelosi’s successor targets AI</title>
  <link>https://www.technologyreview.com/2026/11/10/1148150/the-download/</link>
  <pubDate>Tue, 10 Nov 2026 13:10:00 +0000</pubDate>
  <description><![CDATA[This is today&#8217;s edition of The Download, our weekday newsletter.]]></description>
</item></channel></rss>`;
const HN = `<item><title><![CDATA[Protecting SSH Keys with macOS Secure Enclave]]></title><description><![CDATA[ <p>Article URL: <a href="https://gatezh.com/x/">https://gatezh.com/x/</a></p> <p>Points: 247</p> ]]></description><pubDate>Wed, 11 Nov 2026 04:28:57 +0000</pubDate><link>https://gatezh.com/x/</link></item>`;
const GUARDIAN = `<item><title>Nvidia’s value tumbles – business live</title><link>https://www.theguardian.com/business/live/2026/nov/11/nvidia</link><description>&lt;p&gt;Rolling coverage of the latest economic and financial news&lt;/p&gt;&lt;p&gt;&lt;strong&gt;Shares recover.&lt;/strong&gt;&lt;/p&gt;</description><pubDate>Wed, 11 Nov 2026 09:40:00 GMT</pubDate></item>`;
const BBC = `<item><title><![CDATA[Poundland set for more time]]></title><link>https://www.bbc.co.uk/news/articles/c37?at_medium=RSS&amp;at_campaign=rss</link><pubDate>Wed, 11 Nov 2026 10:03:34 GMT</pubDate></item>`;

test('reads title, link, date and a plain description', () => {
  const [i] = parseRss(TECHREVIEW);
  expect(i.title).toBe('The Download: Pelosi’s successor targets AI');
  expect(i.link).toBe('https://www.technologyreview.com/2026/11/10/1148150/the-download/');
  expect(i.snippet).toBe('This is today’s edition of The Download, our weekday newsletter.');
  expect(i.publishedAt).toBe(Date.UTC(2026, 10, 10, 13, 10));
});

test('escaped HTML becomes text; entities in links are undone', () => {
  const [g] = parseRss(GUARDIAN);
  expect(g.snippet).toBe('Rolling coverage of the latest economic and financial news Shares recover.');
  const [b] = parseRss(BBC);
  expect(b.link).toBe('https://www.bbc.co.uk/news/articles/c37?at_medium=RSS&at_campaign=rss');
  expect(b.snippet).toBeNull();
});

test('a list of links is not a description', () => {
  expect(parseRss(HN)[0].snippet).toBeNull();
});

test('long descriptions are cut at a word', () => {
  const s = snippetOf('word '.repeat(80))!;
  expect(s.length).toBeLessThanOrEqual(201);
  expect(s.endsWith('word…')).toBe(true);
});

test('dates with offsets', () => {
  expect(parseRssDate('Mon, 09 Nov 2026 18:31:34 +0500')).toBe(Date.UTC(2026, 10, 9, 13, 31, 34));
  expect(parseRssDate('not a date')).toBeNull();
});

const now = Date.UTC(2026, 10, 11, 12);
const item = (id: string, feedId: string, topic: 'ai' | 'economy', hoursAgo: number): StoredItem => ({
  id, feedId, topic, source: feedId, title: id, link: `https://x/${id}`, snippet: null, publishedAt: now - hoursAgo * 3_600_000, fetchedAt: now,
});

test('edition: three AI and two economy, sources taken in turn, newest first', () => {
  const items = [
    item('a1', 'ars', 'ai', 1), item('a2', 'ars', 'ai', 2), item('a3', 'ars', 'ai', 3),
    item('t1', 'techreview', 'ai', 5), item('d1', 'dawn', 'economy', 1), item('d2', 'dawn', 'economy', 2), item('b1', 'bbcbiz', 'economy', 4),
  ];
  expect(compileEdition(items, new Set(), now).map((i) => i.id)).toEqual(['a1', 't1', 'a2', 'd1', 'b1']);
});

test('edition: old items and items already shown are left out, and it may be short', () => {
  const items = [item('old', 'ars', 'ai', 60), item('seen', 'ars', 'ai', 1), item('new', 'dawn', 'economy', 1)];
  expect(compileEdition(items, new Set(['seen']), now).map((i) => i.id)).toEqual(['new']);
});
