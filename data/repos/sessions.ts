import { getDb } from '../db';

export type ItemKind = 'quote_shown' | 'read_done' | 'deck_done' | 'recall_done' | 'news_done';

// ref_ids of `kind` logged on dates in [from, to).
export async function idsBetween(kind: ItemKind, from: string, to: string): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ ref_id: string }>(
    'SELECT DISTINCT ref_id FROM session_items WHERE kind = ? AND date >= ? AND date < ?',
    kind, from, to,
  );
  return rows.map((r) => r.ref_id);
}

export async function itemsOn(date: string): Promise<{ kind: ItemKind; ref_id: string }[]> {
  const db = await getDb();
  return db.getAllAsync('SELECT kind, ref_id FROM session_items WHERE date = ?', date);
}

// Logs an item. Finishing a deck or a read completes the day (the low bar in docs/decisions.md).
export async function logItem(date: string, kind: ItemKind, refId: string, minutes = 0) {
  const db = await getDb();
  await db.withExclusiveTransactionAsync(async (tx) => {
    const res = await tx.runAsync(
      'INSERT OR IGNORE INTO session_items (date, kind, ref_id, ts) VALUES (?,?,?,?)',
      date, kind, refId, Date.now(),
    );
    // Reading the news is not what makes a day count.
    if (kind === 'quote_shown' || kind === 'news_done' || res.changes === 0) return;
    await tx.runAsync(
      `INSERT INTO sessions (date, minutes_read, items_done, completed) VALUES (?, ?, 1, 1)
       ON CONFLICT(date) DO UPDATE SET minutes_read = minutes_read + excluded.minutes_read,
         items_done = items_done + 1, completed = 1`,
      date, minutes,
    );
  });
}

export async function completedDates(): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ date: string }>('SELECT date FROM sessions WHERE completed = 1');
  return rows.map((r) => r.date);
}

// Dev builds only (Settings): clears what was shown and finished so the deck and reads come back.
// Never touches reviews, which are kept forever.
export async function resetHistory() {
  const db = await getDb();
  await db.withExclusiveTransactionAsync(async (tx) => {
    await tx.runAsync('DELETE FROM session_items');
    await tx.runAsync('DELETE FROM sessions');
  });
}

export async function minutesOn(date: string): Promise<number> {
  const db = await getDb();
  const r = await db.getFirstAsync<{ minutes_read: number }>('SELECT minutes_read FROM sessions WHERE date = ?', date);
  return Math.round(r?.minutes_read ?? 0);
}
