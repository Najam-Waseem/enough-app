import { getDb } from '../db';

export type Read = { id: string; kind: string; duration_min: number; word_count: number; body_md: string };

export async function allReads(): Promise<Read[]> {
  const db = await getDb();
  return db.getAllAsync<Read>('SELECT id, kind, duration_min, word_count, body_md FROM reads');
}

export async function readById(id: string): Promise<Read | null> {
  const db = await getDb();
  return db.getFirstAsync<Read>('SELECT id, kind, duration_min, word_count, body_md FROM reads WHERE id = ?', id);
}
