// Usage: node tools/make-reads.mjs   Cuts verbatim excerpts from the Gutenberg texts in tools/.cache
// according to content/reads.spec.json and writes content/reads.excerpts.json.
// A spec entry: { id, kind: "1min" | "5min", title, book: "b001", start: "exact opening words", locator }.
import { readFileSync, writeFileSync } from 'node:fs';

const TARGET = { '1min': { duration: 1, words: 150, min: 110, max: 210 }, '5min': { duration: 5, words: 750, min: 600, max: 900 } };
const books = JSON.parse(readFileSync('content/books.seed.json', 'utf8')).books;
const specs = JSON.parse(readFileSync('content/reads.spec.json', 'utf8')).reads;

const sentenceSplit = /(?<=[.!?]["”’']?)\s+(?=["“‘']?[A-Z])/;
const wordCount = (s) => s.split(/\s+/).filter(Boolean).length;
const cache = new Map();
// Curly and straight quotes count as the same when looking for the start, so the spec can use plain ones.
const plain = (x) => x.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

// Paragraphs of the book's own text, with page markers, footnote letters and italics marks removed.
function paragraphs(book) {
  if (cache.has(book.id)) return cache.get(book.id);
  const pg = /pg(\d+)\.txt/.exec(book.source_url)[1];
  let t = readFileSync(`tools/.cache/pg${pg}.txt`, 'utf8').replace(/\r/g, '');
  t = t.slice(t.indexOf('\n', t.indexOf('*** START OF')) + 1, t.indexOf('*** END OF'));
  const paras = t
    .split(/\n\s*\n/)
    .map((p) =>
      p
        .replace(/\{\d+\}/g, ' ')
        .replace(/\[Illustration[^\]]*\]|\[(?:[A-Z]|\d+)\]/g, '')
        .replace(/_/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .map((p) => (book.id === 'b001' ? p.replace(/^\d{1,2}\.\s+/, '') : book.id === 'b005' ? p.replace(/^[IVXLC]+\.\s+/, '') : p))
    .filter((p) => p && !/^[IVXLC]+\.?$/.test(p) && !(p === p.toUpperCase() && wordCount(p) < 12));
  cache.set(book.id, paras);
  return paras;
}

function cut(spec) {
  const book = books.find((b) => b.id === spec.book);
  const paras = paragraphs(book);
  const t = TARGET[spec.kind];
  const pi = paras.findIndex((p) => plain(p).includes(plain(spec.start)));
  if (pi < 0) throw new Error(`${spec.id}: start not found: ${spec.start}`);
  const out = [];
  let total = 0;
  for (let i = pi; i < paras.length && total < t.words; i++) {
    let sentences = paras[i].split(sentenceSplit);
    if (i === pi) {
      const at = plain(paras[i]).indexOf(plain(spec.start));
      sentences = paras[i].slice(at).split(sentenceSplit);
    }
    const whole = sentences.join(' ');
    // Take a whole paragraph while it stays near the target, otherwise cut at a sentence.
    if (total + wordCount(whole) <= t.words * 1.25) {
      out.push(whole);
      total += wordCount(whole);
    } else {
      const part = [];
      for (const s of sentences) {
        if (total >= t.words || (total >= t.min && total + wordCount(s) > t.max)) break;
        part.push(s);
        total += wordCount(s);
      }
      out.push(part.join(' '));
    }
  }
  // End on a finished sentence, never on a dash or a comma.
  const end = [...out[out.length - 1].matchAll(/[.!?]["”’']?(?=\s|$)/g)].pop();
  if (end) out[out.length - 1] = out[out.length - 1].slice(0, end.index + end[0].length);
  const body = out.join('\n\n');
  const n = wordCount(body);
  if (n < t.min || n > t.max) console.warn(`  ${spec.id}: ${n} words, outside ${t.min}-${t.max}`);
  return {
    id: spec.id,
    kind: spec.kind,
    duration_min: t.duration,
    word_count: n,
    body_md: `# ${spec.title}\n\n${body}`,
    source_work_id: spec.book,
    origin: 'excerpt',
    drafted_by: 'claude',
    human_reviewed: false,
    locator: spec.locator,
  };
}

const reads = specs.map(cut);
writeFileSync('content/reads.excerpts.json', JSON.stringify({ _note: 'Verbatim excerpts cut by tools/make-reads.mjs from the books in books.seed.json. The choice of passage was made by Claude; human_reviewed stays false until Najam reads them.', reads }, null, 2) + '\n');
for (const r of reads) console.log(`${r.id} ${r.kind} ${String(r.word_count).padStart(4)}w  ${r.body_md.split('\n')[0].slice(2, 50)}`);
