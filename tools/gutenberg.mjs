// Shared by make-reads.mjs and make-book-text.mjs: the body of a cached Project Gutenberg text, cleaned.
import { readFileSync } from 'node:fs';

export const wordCount = (s) => s.split(/\s+/).filter(Boolean).length;

// The text between Gutenberg's start and end markers, as lines (line breaks kept for finding headings).
export function bodyText(pg) {
  const t = readFileSync(`tools/.cache/pg${pg}.txt`, 'utf8').replace(/\r/g, '');
  return t.slice(t.indexOf('\n', t.indexOf('*** START OF')) + 1, t.indexOf('*** END OF'));
}

// One paragraph of source text with page markers, captions, footnote letters and italics marks removed.
export function cleanParagraph(p, bookId) {
  let s = p
    .replace(/\{\d+\}/g, ' ')
    .replace(/\[Illustration[^\]]*\]|\[(?:[A-Z]|\d+)\]/g, '')
    .replace(/_/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (bookId === 'b001') s = s.replace(/^\d{1,2}\.\s+/, '');
  if (bookId === 'b005') s = s.replace(/^[IVXLC]+\.\s+/, '');
  return s;
}

// Paragraphs of a stretch of text, headings and bare numerals dropped.
export function paragraphsOf(text, bookId) {
  return text
    .split(/\n\s*\n/)
    .map((p) => cleanParagraph(p, bookId))
    .filter((p) => p && !/^[IVXLC]+\.?$/.test(p) && !(p === p.toUpperCase() && wordCount(p) < 12));
}
