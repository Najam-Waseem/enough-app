import { CHECKIN_MAX, type CheckinKind } from '@/core/checkin';
import { getDb } from '../db';

export async function checkinsOn(date: string): Promise<{ kind: CheckinKind; text: string | null }[]> {
  const db = await getDb();
  return db.getAllAsync('SELECT kind, text FROM checkins WHERE date = ?', date);
}

// One of each kind a day; saving again replaces the earlier line.
export async function saveCheckin(date: string, kind: CheckinKind, text: string) {
  const db = await getDb();
  await db.withExclusiveTransactionAsync(async (tx) => {
    await tx.runAsync('DELETE FROM checkins WHERE date = ? AND kind = ?', date, kind);
    await tx.runAsync('INSERT INTO checkins (date, kind, text) VALUES (?, ?, ?)', date, kind, text.trim().slice(0, CHECKIN_MAX));
  });
}

export async function deleteCheckin(date: string, kind: CheckinKind) {
  const db = await getDb();
  await db.runAsync('DELETE FROM checkins WHERE date = ? AND kind = ?', date, kind);
}
