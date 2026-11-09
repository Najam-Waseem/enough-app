// Usage: npm run validate:content [-- --online]
// Offline: structure, required fields, word range, duplicates. Online: each quote's exact wording must appear on its verified_against page.
import { readFileSync } from 'node:fs';
import { normalize, pageText } from './pageText.mjs';

const FILES = ['content/quotes.seed.json', 'content/quotes.modern.json', 'content/quotes.attributed.json', 'content/quotes.historical.json'];
const STATUSES = ['unchecked', 'verified', 'paraphrase', 'disputed', 'misattributed'];
const online = process.argv.includes('--online');
const errors = [];
const warnings = [];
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
  if (q.status === 'unchecked') warnings.push(`${at}: unchecked (blocks a release build, once the feed is separated)`);
  else if (/todo/i.test(`${q.locator} ${q.verified_against} ${q.license}`)) errors.push(`${at}: checked quote still has a TODO`);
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
if (warnings.length > 3) console.log(`warn ... and ${warnings.length - 3} more unchecked`);
for (const e of errors) console.log('ERROR', e);
console.log(`${quotes.length} quotes, ${quotes.filter((q) => q.status !== 'unchecked').length} checked, ${errors.length} errors${online ? ' (online check on)' : ''}`);
process.exit(errors.length ? 1 : 0);
