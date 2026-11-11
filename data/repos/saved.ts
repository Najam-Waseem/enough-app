import { getDb } from '../db';
import { createCard } from './srs';

export type SavedQuote = { id: string; text: string; author: string; work_id: string | null; status: string; note?: string | null };
export type SavedHighlight = { id: number; text: string; body_md: string; note?: string | null };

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

// shortcut: a highlight is a whole paragraph ('p<index>'); character offsets come with the reader spike (M7).
export async function highlightAnchors(readId: string): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ anchor: string }>("SELECT anchor FROM highlights WHERE ref_type = 'read' AND ref_id = ?", readId);
  return rows.map((r) => r.anchor);
}

// Tap on, tap off. A highlight is also a recall card; removing it retires the card but keeps its reviews.
export async function toggleHighlight(readId: string, anchor: string, text: string, date: string): Promise<boolean> {
  const db = await getDb();
  let on = false;
  await db.withExclusiveTransactionAsync(async (tx) => {
    const row = await tx.getFirstAsync<{ id: number }>(
      "SELECT id FROM highlights WHERE ref_type = 'read' AND ref_id = ? AND anchor = ?", readId, anchor,
    );
    if (row) {
      await tx.runAsync('DELETE FROM highlights WHERE id = ?', row.id);
      await tx.runAsync("UPDATE srs_cards SET retired = 1 WHERE ref_type = 'highlight' AND ref_id = ?", String(row.id));
    } else {
      const res = await tx.runAsync(
        "INSERT INTO highlights (ref_type, ref_id, anchor, text, created_at) VALUES ('read', ?, ?, ?, ?)",
        readId, anchor, text, Date.now(),
      );
      await createCard(tx, 'highlight', String(res.lastInsertRowId), date);
      on = true;
    }
  });
  return on;
}

export async function listHighlights(): Promise<SavedHighlight[]> {
  const db = await getDb();
  return db.getAllAsync<SavedHighlight>(
    `SELECT h.id, h.text, r.body_md, h.note FROM highlights h JOIN reads r ON r.id = h.ref_id ORDER BY h.created_at DESC`,
  );
}
