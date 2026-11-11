import type { SQLiteDatabase } from 'expo-sqlite';
import { applyRating, nextDue, type Rating } from '@/core/recallLadder';
import { getDb } from '../db';

export type CardRef = { id: number; due: string };
export type CardView = { id: number; step: number; cue: string; answer: string };

type Tx = Pick<SQLiteDatabase, 'runAsync' | 'getFirstAsync'>;

// A new card starts at step 1 and is first due the next day.
export async function createCard(tx: Tx, refType: 'quote' | 'highlight', refId: string, date: string) {
  await tx.runAsync(
    'INSERT INTO srs_cards (ref_type, ref_id, step, due) VALUES (?, ?, 0, ?)',
    refType, refId, nextDue(date, 0),
  );
}

export async function dueCards(date: string): Promise<CardRef[]> {
  const db = await getDb();
  return db.getAllAsync<CardRef>('SELECT id, due FROM srs_cards WHERE retired = 0 AND due <= ?', date);
}

type Row = { id: number; step: number; ref_type: string; author: string | null; work_id: string | null; qtext: string | null; htext: string | null; body_md: string | null; book_title: string | null };

// Cue and answer for each card, in the order of `ids`. Cards whose source is gone are skipped.
export async function cardViews(ids: number[]): Promise<CardView[]> {
  if (ids.length === 0) return [];
  const db = await getDb();
  const rows = await db.getAllAsync<Row>(
    `SELECT c.id, c.step, c.ref_type, q.author, q.work_id, q.text AS qtext, h.text AS htext, r.body_md, b.title AS book_title
     FROM srs_cards c
     LEFT JOIN quotes q ON c.ref_type = 'quote' AND q.id = c.ref_id
     LEFT JOIN highlights h ON c.ref_type = 'highlight' AND h.id = CAST(c.ref_id AS INTEGER)
     LEFT JOIN reads r ON h.ref_type = 'read' AND r.id = h.ref_id
     LEFT JOIN books b ON h.ref_type = 'book' AND b.id = h.ref_id
     WHERE c.id IN (${ids.map(() => '?').join(',')})`,
    ...ids,
  );
  const views = new Map<number, CardView>();
  for (const r of rows) {
    if (r.ref_type === 'quote' && r.qtext)
      views.set(r.id, { id: r.id, step: r.step, cue: `${r.author}${r.work_id ? `, ${r.work_id}` : ''}`, answer: r.qtext });
    else if (r.ref_type === 'highlight' && r.htext) {
      const title = r.book_title ?? r.body_md?.match(/^# (.+)$/m)?.[1] ?? 'a read';
      views.set(r.id, { id: r.id, step: r.step, cue: `A passage you highlighted in "${title}"`, answer: r.htext });
    }
  }
  return ids.map((id) => views.get(id)).filter((v): v is CardView => !!v);
}

// Writes one review row (kept forever) and moves the card along the ladder.
export async function rateCard(card: { id: number; step: number }, rating: Rating, date: string, recallText: string) {
  const { step, due } = applyRating(card.step, rating, date);
  const db = await getDb();
  await db.withExclusiveTransactionAsync(async (tx) => {
    await tx.runAsync(
      'INSERT INTO reviews (srs_card_id, ts, rating, recall_text) VALUES (?, ?, ?, ?)',
      card.id, Date.now(), rating, recallText || null,
    );
    await tx.runAsync('UPDATE srs_cards SET step = ?, due = ?, last_rating = ? WHERE id = ?', step, due, rating, card.id);
  });
}

// Dev builds only (Settings): makes every active card due today so recall can be tried at once.
export async function makeCardsDue(date: string) {
  const db = await getDb();
  await db.runAsync('UPDATE srs_cards SET due = ? WHERE retired = 0', date);
}
