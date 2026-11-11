// Usage:
//   node tools/make-quotes.mjs                     build verified quotes from content/quotes.spec.json
//   node tools/make-quotes.mjs --find b001 word    list sentences in a book that contain "word" (to choose lines)
// Each spec line is { book, text, categories? }. The text must appear verbatim in the cached Gutenberg file.
// The locator is worked out from the book's own headings, never typed by hand.
// Writes ids h101 and up into content/quotes.historical.json, keeping the hand-made h001-h099 entries.
import { readFileSync, writeFileSync } from 'node:fs';
import { bodyText } from './gutenberg.mjs';
import { normalize } from './pageText.mjs';

const books = JSON.parse(readFileSync('content/books.seed.json', 'utf8')).books;
const clean = (s) => s.replace(/\{\d+\}/g, ' ').replace(/\[Illustration[^\]]*\]|\[(?:[A-Z]|\d+)\]/g, '').replace(/_/g, '');

const WALDEN = ['Economy', 'Where I Lived, and What I Lived For', 'Reading', 'Sounds', 'Solitude', 'Visitors', 'The Bean-Field', 'The Village', 'The Ponds', 'Baker Farm', 'Higher Laws', 'Brute Neighbors', 'House-Warming', 'Former Inhabitants and Winter Visitors', 'Winter Animals', 'The Pond in Winter', 'Spring', 'Conclusion'];
const title = (s) => s.toLowerCase().replace(/\.$/, '').replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\b(Of|The|And|A)\b/g, (w, _, i) => (i ? w.toLowerCase() : w));

// How each book marks its parts. top: a heading line (prev: the lines just above it). sub: how a paragraph starts when it is numbered.
// from: the opening words of the author's own text, so nothing from an editor's preface is taken. needSub: only numbered paragraphs count.
const ordinal = (prev) => /THE (\w+) BOOK OF THE DIALOGUES? /.exec(prev)?.[1]?.toLowerCase();
const RULES = {
  b001: { author: 'Marcus Aurelius', work: 'Meditations', needSub: true, from: 'From my grandfather Verus', top: (l) => /^([IVX]+)\.$/.exec(l)?.[1] && `Book ${/^([IVX]+)\./.exec(l)[1]}`, sub: (p) => /^(\d+)\.\s/.exec(p)?.[1] && `section ${/^(\d+)\./.exec(p)[1]}` },
  b002: { author: 'Henry David Thoreau', work: 'Walden', from: 'When I wrote the following pages', top: (l) => WALDEN.includes(l.trim()) && `"${l.trim()}"` },
  b003: { author: 'Ralph Waldo Emerson', work: 'Essays: First Series', top: (l, next) => /^[IVX]+\.$/.test(l) && next && `"${title(next)}"` },
  b004: { author: 'Epictetus', work: 'Enchiridion', top: (l) => /^([IVXLC]+)\.?$/.test(l) && `section ${l.replace('.', '')}` },
  b005: { author: 'Seneca', work: 'Minor Dialogues', top: (l, next, prev) => /^OF [A-Z ,]+\.$/.test(l) && `"${title(l)}"${ordinal(prev) ? ` (${ordinal(prev)} book)` : ''}`, sub: (p) => /^([IVXLC]+)\.\s/.exec(p)?.[1] && `section ${/^([IVXLC]+)\./.exec(p)[1]}` },
  b006: { author: 'Socrates (Plato)', work: 'Apology', flat: true, from: 'How you, O Athenians', top: () => false },
  b009: { author: 'Benjamin Franklin', work: 'The Way to Wealth', flat: true, from: 'COURTEOUS READER', top: () => false },
  b010: { author: 'Frederick Douglass', work: 'Narrative of the Life of Frederick Douglass', from: 'I was born in Tuckahoe', top: (l) => /^CHAPTER [IVXL]+\.?$/.test(l) && `chapter ${l.split(' ')[1]}` },
  // Each discourse opens with its title in capitals, running into the text after a dash. The Encheiridion at the end is left out (b004 has it).
  b013: {
    author: 'Epictetus', work: 'Discourses', from: 'Of all the faculties (except', to: 'THE ENCHEIRIDION, OR MANUAL',
    top: (l, next) => /^[A-Z]{2,} [A-Z]{2,}/.test(l) && (/^([A-Z][A-Z ,;'’]+?)\.?—/.exec(`${l} ${next ?? ''}`)?.[1] ?? null) && `"${title(/^([A-Z][A-Z ,;'’]+?)\.?—/.exec(`${l} ${next ?? ''}`)[1])}"`,
  },
  b014: { author: 'Seneca', work: 'On Benefits', from: 'Among the numerous faults of those', top: (l) => /^BOOK ([IVX]+)\.$/.test(l) && `Book ${l.slice(5, -1)}`, subScan: /^([IVXLC]+)\.(?:\s|$)/, subName: 'section' },
  b015: { author: 'Confucius', work: 'The Analects', from: "The Master said, 'Is it not pleasant to learn", top: (l) => /^BOOK ([IVXL]+)\./.exec(l) && `Book ${/^BOOK ([IVXL]+)\./.exec(l)[1]}`, subScan: /^CHAP(?:TER|\.)\s*([IVXL]+)\./, subName: 'chapter' },
};

function load(bookId) {
  const book = books.find((b) => b.id === bookId);
  const lines = bodyText(/pg(\d+)\.txt/.exec(book.source_url)[1]).split('\n');
  // One normalised string for the whole book, with the offset where each line starts.
  let joined = '';
  const starts = [];
  for (const l of lines) { starts.push(joined.length); joined += normalize(clean(l)) + ' '; }
  return { book, lines, joined, starts };
}

function locate(src, rule, text) {
  const at = src.joined.indexOf(normalize(clean(text)).replace(/[.!?]+$/, ''));
  if (at < 0) return null;
  const fromAt = rule.from ? src.joined.indexOf(normalize(rule.from)) : 0;
  if (at < fromAt) return null;
  if (rule.to && at > src.joined.indexOf(normalize(rule.to), fromAt)) return null;
  let line = 0;
  while (line + 1 < src.starts.length && src.starts[line + 1] <= at) line++;
  let head = null;
  for (let i = line; i >= 0 && !head; i--) {
    const l = src.lines[i].trim();
    const next = src.lines.slice(i + 1).find((x) => x.trim())?.trim();
    head = rule.top(l, next, src.lines.slice(Math.max(0, i - 4), i).join(' ')) || null;
  }
  let p = line;
  while (p > 0 && src.lines[p - 1].trim()) p--;
  let sub = rule.sub?.(src.lines[p].trim()) || null;
  // Some books number their sections on any line, not only at a paragraph start: take the nearest one above.
  for (let j = line; rule.subScan && !sub && j >= 0 && !rule.top(src.lines[j].trim(), '', ''); j--) {
    const m = rule.subScan.exec(src.lines[j].trim());
    if (m) sub = `${rule.subName} ${m[1]}`;
  }
  // A book with headings must have one before the line, or the line is from the editor's preface.
  if ((!head && !rule.flat) || (rule.needSub && !sub)) return null;
  return [rule.work, head, sub].filter(Boolean).join(', ');
}

if (process.argv[2] === '--find') {
  const [, , , id, word] = process.argv;
  const src = load(id);
  const text = clean(src.lines.join('\n')).split(/\n\s*\n/).map((p) => p.replace(/\s+/g, ' ').trim());
  for (const p of text)
    for (const s of p.split(/(?<=[.!?;]["”’]?)\s+(?=["“‘]?[A-Z])/))
      if (s.toLowerCase().includes(word.toLowerCase()) && s.split(' ').length >= 8 && s.split(' ').length <= 40) { const loc = locate(src, RULES[id], s); if (loc) console.log(`- [${loc}] ${s}`); }
  process.exit(0);
}

const spec = JSON.parse(readFileSync('content/quotes.spec.json', 'utf8')).quotes;
const cache = new Map();
const out = [];
let bad = 0;
spec.forEach((s, i) => {
  const rule = RULES[s.book];
  if (!cache.has(s.book)) cache.set(s.book, load(s.book));
  const src = cache.get(s.book);
  const locator = locate(src, rule, s.text);
  if (!locator) { console.log(`NOT VERBATIM (${s.book}): ${s.text}`); bad++; return; }
  const b = src.book;
  out.push({
    id: `h${101 + i}`,
    text: s.text,
    author: rule.author,
    work: rule.work,
    locator,
    translator: b.translator ?? null,
    edition_year: b.translation_year ?? b.original_pub_year ?? null,
    categories: s.categories ?? (['b001', 'b004', 'b005'].includes(s.book) ? ['stoic', 'historical'] : ['historical']),
    status: 'verified',
    verified_against: b.source_url,
    license: `public domain: ${b.pd_basis}`,
  });
});
const file = 'content/quotes.historical.json';
const data = JSON.parse(readFileSync(file, 'utf8'));
data.quotes = [...data.quotes.filter((q) => Number(q.id.slice(1)) < 100), ...out];
if (bad) { console.log(`${bad} lines not verbatim, nothing written`); process.exit(1); }
writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log(`wrote ${out.length} verified quotes (h101-h${100 + out.length}) to ${file}`);
