import { getDb } from '../db';

export type ItemKind = 'quote_shown' | 'read_done' | 'deck_done';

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
    if (kind === 'quote_shown' || res.changes === 0) return;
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
