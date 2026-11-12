import { getDb } from '../db';
import { createCard } from './srs';

export type SavedQuote = { id: string; text: string; author: string; work_id: string | null; status: string; note?: string | null };
// A highlight in a read (body_md gives its title) or in a library book (book_title).
export type SavedHighlight = { id: number; text: string; body_md: string | null; book_title?: string | null; note?: string | null };
export type HighlightSource = 'read' | 'book';

// A short note on something you kept (R7). An empty note clears it.
export const NOTE_MAX = 280;
export async function setNote(kind: 'quote' | 'highlight', id: string | number, note: string) {
  const db = await getDb();
  const value = note.trim().slice(0, NOTE_MAX) || null;
  if (kind === 'quote') await db.runAsync("UPDATE saved SET note = ? WHERE ref_type = 'quote' AND ref_id = ?", value, String(id));
  else await db.runAsync('UPDATE highlights SET note = ? WHERE id = ?', value, Number(id));
}

export async function savedQuoteIds(): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ ref_id: string }>("SELECT ref_id FROM saved WHERE ref_type = 'quote'");
  return rows.map((r) => r.ref_id);
}

// Saving a quote also puts it on the recall ladder. Saving twice does nothing.
export async function saveQuote(quoteId: string, date: string) {
  const db = await getDb();
  await db.withExclusiveTransactionAsync(async (tx) => {
    const have = await tx.getFirstAsync("SELECT 1 FROM saved WHERE ref_type = 'quote' AND ref_id = ?", quoteId);
    if (have) return;
    await tx.runAsync("INSERT INTO saved (ref_type, ref_id, created_at) VALUES ('quote', ?, ?)", quoteId, Date.now());
    await createCard(tx, 'quote', quoteId, date);
  });
}

export async function listSavedQuotes(): Promise<SavedQuote[]> {
  const db = await getDb();
  return db.getAllAsync<SavedQuote>(
    `SELECT q.id, q.text, q.author, q.work_id, q.status, s.note FROM saved s
     JOIN quotes q ON s.ref_type = 'quote' AND q.id = s.ref_id ORDER BY s.created_at DESC`,
  );
}

// shortcut: a highlight is a whole paragraph ('p<index>' in a read, 'c<chapter>p<index>' in a book); character offsets would let it be part of one.
export async function highlightAnchors(refId: string, source: HighlightSource = 'read'): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ anchor: string }>('SELECT anchor FROM highlights WHERE ref_type = ? AND ref_id = ?', source, refId);
  return rows.map((r) => r.anchor);
}

// Tap on, tap off. A highlight is also a recall card; removing it retires the card but keeps its reviews.
export async function toggleHighlight(refId: string, anchor: string, text: string, date: string, source: HighlightSource = 'read'): Promise<boolean> {
  const db = await getDb();
  let on = false;
  await db.withExclusiveTransactionAsync(async (tx) => {
    const row = await tx.getFirstAsync<{ id: number }>(
      'SELECT id FROM highlights WHERE ref_type = ? AND ref_id = ? AND anchor = ?', source, refId, anchor,
    );
    if (row) {
      await tx.runAsync('DELETE FROM highlights WHERE id = ?', row.id);
      await tx.runAsync("UPDATE srs_cards SET retired = 1 WHERE ref_type = 'highlight' AND ref_id = ?", String(row.id));
    } else {
      const res = await tx.runAsync(
        'INSERT INTO highlights (ref_type, ref_id, anchor, text, created_at) VALUES (?, ?, ?, ?, ?)',
        source, refId, anchor, text, Date.now(),
      );
      await createCard(tx, 'highlight', String(res.lastInsertRowId), date);
      on = true;
    }
  });
  return on;
}

// Where a highlight came from. Old rows are all reads.
export const HIGHLIGHT_SOURCES = "LEFT JOIN reads r ON h.ref_type = 'read' AND r.id = h.ref_id LEFT JOIN books b ON h.ref_type = 'book' AND b.id = h.ref_id";

export async function listHighlights(): Promise<SavedHighlight[]> {
  const db = await getDb();
  return db.getAllAsync<SavedHighlight>(
    `SELECT h.id, h.text, r.body_md, b.title AS book_title, h.note FROM highlights h ${HIGHLIGHT_SOURCES} ORDER BY h.created_at DESC`,
  );
}

// The line you kept on a given day, for the end of the day: the newest quote you saved or passage you highlighted.
export async function keptOn(date: string): Promise<{ text: string; source: string } | null> {
  const db = await getDb();
  const [y, m, d] = date.split('-').map(Number);
  const from = new Date(y, m - 1, d).getTime();
  const to = new Date(y, m - 1, d + 1).getTime();
  const quote = await db.getFirstAsync<{ text: string; author: string; work_id: string | null; status: string; at: number }>(
    `SELECT q.text, q.author, q.work_id, q.status, s.created_at AS at FROM saved s JOIN quotes q ON s.ref_type = 'quote' AND q.id = s.ref_id
     WHERE s.created_at >= ? AND s.created_at < ? ORDER BY s.created_at DESC LIMIT 1`,
    from, to,
  );
  const mark = await db.getFirstAsync<{ text: string; body_md: string | null; book_title: string | null; at: number }>(
    `SELECT h.text, r.body_md, b.title AS book_title, h.created_at AS at FROM highlights h ${HIGHLIGHT_SOURCES}
     WHERE h.created_at >= ? AND h.created_at < ? ORDER BY h.created_at DESC LIMIT 1`,
    from, to,
  );
  if (mark && (!quote || mark.at > quote.at))
    return { text: mark.text, source: mark.book_title ?? mark.body_md?.match(/^# (.+)$/m)?.[1] ?? 'A read' };
  if (quote) return { text: quote.text, source: `${quote.author}${quote.work_id ? `, ${quote.work_id}` : ''}${quote.status === 'unchecked' ? '. Unverified' : ''}` };
  return null;
}
