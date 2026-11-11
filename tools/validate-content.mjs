// Usage: npm run validate:content [-- --online]
// Offline: structure, required fields, word range, duplicates. Online: each quote's exact wording must appear on its verified_against page.
import { existsSync, readFileSync } from 'node:fs';
import { normalize, pageText } from './pageText.mjs';

const FILES = ['content/quotes.seed.json', 'content/quotes.modern.json', 'content/quotes.attributed.json', 'content/quotes.historical.json'];
const STATUSES = ['unchecked', 'verified', 'paraphrase', 'disputed', 'misattributed'];
const online = process.argv.includes('--online');
const errors = [];
const warnings = [];
// Najam's decision of 8 Nov 2026: the attributed tier ships as Unverified, so it is counted, not warned about.
const ATTRIBUTED = 'content/quotes.attributed.json';
const quotes = FILES.flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).quotes.map((q) => ({ ...q, file: f })));

const ids = new Set();
const texts = new Set();
for (const q of quotes) {
  const at = `${q.file} ${q.id}`;
  for (const k of ['id', 'text', 'author', 'locator', 'status', 'verified_against', 'license'])
    if (typeof q[k] !== 'string' || !q[k].trim()) errors.push(`${at}: missing ${k}`);
  if (!STATUSES.includes(q.status)) errors.push(`${at}: bad status ${q.status}`);
  const words = (q.text ?? '').trim().split(/\s+/).length;
  if (words > 60) errors.push(`${at}: ${words} words, hard max 60`);
  if (ids.has(q.id)) errors.push(`${at}: duplicate id`);
  if (texts.has(q.text)) errors.push(`${at}: duplicate text`);
  ids.add(q.id);
  texts.add(q.text);
  if (q.status === 'unchecked' && q.file !== ATTRIBUTED) warnings.push(`${at}: unchecked (blocks a release build)`);
  if (q.status !== 'unchecked' && q.file === ATTRIBUTED) errors.push(`${at}: the attributed tier holds unchecked quotes only`);
  if (q.status !== 'unchecked' && /todo/i.test(`${q.locator} ${q.verified_against} ${q.license}`)) errors.push(`${at}: checked quote still has a TODO`);
}

// Reads: structure, length, a real source book, and (when the book is in tools/.cache) wording that is verbatim.
const RANGE = { '1min': [100, 215, 1], '5min': [600, 900, 5] };
const books = JSON.parse(readFileSync('content/books.seed.json', 'utf8')).books;
const reads = ['content/reads.seed.json', 'content/reads.excerpts.json'].flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).reads.map((r) => ({ ...r, file: f })));
const sourceText = new Map();
const clean = (s) => normalize(s.replace(/\{\d+\}/g, ' ').replace(/\[Illustration[^\]]*\]|\[(?:[A-Z]|\d+)\]/g, '').replace(/_/g, ''));
const readIds = new Set();
for (const r of reads) {
  const at = `${r.file} ${r.id}`;
  const body = r.body_md.replace(/^# .*\n+/, '');
  const words = body.split(/\s+/).filter(Boolean).length;
  const [lo, hi, minutes] = RANGE[r.kind] ?? [0, 0, 0];
  if (!RANGE[r.kind]) errors.push(`${at}: bad kind ${r.kind}`);
  else {
    if (r.duration_min !== minutes) errors.push(`${at}: duration_min ${r.duration_min} for ${r.kind}`);
    if (words < lo || words > hi) errors.push(`${at}: ${words} words, outside ${lo}-${hi}`);
  }
  if (Math.abs(words - r.word_count) > Math.max(8, r.word_count * 0.05)) errors.push(`${at}: word_count ${r.word_count} but the text has ${words}`);
  if (readIds.has(r.id)) errors.push(`${at}: duplicate id`);
  readIds.add(r.id);
  if (!r.human_reviewed) warnings.push(`${at}: not yet read by a human (blocks a release build)`);
  if (r.origin !== 'excerpt') continue;
  const book = books.find((b) => b.id === r.source_work_id);
  if (!book) { errors.push(`${at}: source book ${r.source_work_id} is not in books.seed.json`); continue; }
  const pg = /pg(\d+)\.txt/.exec(book.source_url)?.[1];
  const file = `tools/.cache/pg${pg}.txt`;
  if (!existsSync(file)) { warnings.push(`${at}: ${file} is missing, wording not checked`); continue; }
  if (!sourceText.has(pg)) sourceText.set(pg, clean(readFileSync(file, 'utf8')));
  body.split(/\n\n/).forEach((p, i) => {
    if (!sourceText.get(pg).includes(clean(p))) errors.push(`${at}: paragraph ${i + 1} is not verbatim in ${book.title}`);
  });
}

// Offline: a checked quote whose source is a cached Gutenberg text must appear in it word for word.
let bookChecked = 0;
for (const q of quotes.filter((x) => x.status !== 'unchecked')) {
  const pg = /gutenberg\.org\/cache\/epub\/(\d+)\//.exec(q.verified_against)?.[1];
  if (!pg || !existsSync(`tools/.cache/pg${pg}.txt`)) continue;
  if (!sourceText.has(pg)) sourceText.set(pg, clean(readFileSync(`tools/.cache/pg${pg}.txt`, 'utf8')));
  if (!sourceText.get(pg).includes(clean(q.text).replace(/[.!?]+$/, ''))) errors.push(`${q.file} ${q.id}: wording not found in Gutenberg #${pg}`);
  bookChecked++;
}

if (online) {
  const cache = new Map();
  for (const q of quotes.filter((x) => x.status !== 'unchecked')) {
    try {
      if (!cache.has(q.verified_against)) cache.set(q.verified_against, await pageText(q.verified_against));
      if (!cache.get(q.verified_against).includes(normalize(q.text).replace(/[.!?]+$/, ''))) errors.push(`${q.id}: wording not found at ${q.verified_against}`);
    } catch (e) {
      errors.push(`${q.id}: could not read ${q.verified_against} (${e.message})`);
    }
  }
}

for (const w of warnings.slice(0, 3)) console.log('warn', w);
if (warnings.length > 3) console.log(`warn ... and ${warnings.length - 3} more`);
console.log(`${quotes.filter((q) => q.file === ATTRIBUTED).length} attributed quotes, shown as Unverified`);
console.log(`${bookChecked} quotes matched word for word against the cached books`);
for (const e of errors) console.log('ERROR', e);
console.log(`${reads.length} reads, ${quotes.length} quotes, ${quotes.filter((q) => q.status !== 'unchecked').length} checked, ${errors.length} errors${online ? ' (online check on)' : ''}`);
process.exit(errors.length ? 1 : 0);
