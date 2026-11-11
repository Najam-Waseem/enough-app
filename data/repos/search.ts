import { getDb } from '../db';
import { likePattern, SEARCH_LIMIT } from '@/core/search';
import type { Entry } from './journal';
import { HIGHLIGHT_SOURCES, type SavedHighlight, type SavedQuote } from './saved';

export type Group<T> = { items: T[]; total: number };
export type SearchResult = { quotes: Group<SavedQuote>; highlights: Group<SavedHighlight>; entries: Group<Entry> };

// Every quote that can be shown (disputed and misattributed ones never are), your highlights and your journal.
export async function searchAll(q: string): Promise<SearchResult> {
  const db = await getDb();
  const p = likePattern(q);
  const group = async <T>(from: string, select: string, order: string, args: string[]): Promise<Group<T>> => {
    const total = (await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n ${from}`, ...args))?.n ?? 0;
    const items = await db.getAllAsync<T>(`SELECT ${select} ${from} ORDER BY ${order} LIMIT ${SEARCH_LIMIT}`, ...args);
    return { items, total };
  };
  const [quotes, highlights, entries] = await Promise.all([
    group<SavedQuote>(
      // A quote also matches on the note you wrote on it.
      `FROM quotes q WHERE q.status NOT IN ('disputed', 'misattributed') AND (q.text LIKE ? ESCAPE '\\' OR q.author LIKE ? ESCAPE '\\'
        OR q.id IN (SELECT ref_id FROM saved WHERE ref_type = 'quote' AND note LIKE ? ESCAPE '\\'))`,
      'q.id, q.text, q.author, q.work_id, q.status', 'q.author, q.id', [p, p, p],
    ),
    group<SavedHighlight>(`FROM highlights h ${HIGHLIGHT_SOURCES} WHERE h.text LIKE ? ESCAPE '\\' OR h.note LIKE ? ESCAPE '\\'`, 'h.id, h.text, r.body_md, b.title AS book_title', 'h.created_at DESC', [p, p]),
    group<Entry>(`FROM journal_entries e WHERE e.body LIKE ? ESCAPE '\\'`, 'e.id, e.body, e.created_at', 'e.created_at DESC', [p]),
  ]);
  return { quotes, highlights, entries };
}
