import { getDb } from '../db';

// What planning needs. The text itself is only loaded when a read is opened.
export type ReadSummary = { id: string; kind: string; duration_min: number; word_count: number };
export type Read = ReadSummary & {
  body_md: string;
  locator: string | null;
  source_title: string | null;
  source_author: string | null;
  source_translator: string | null;
};

export async function allReads(): Promise<ReadSummary[]> {
  const db = await getDb();
  return db.getAllAsync<ReadSummary>('SELECT id, kind, duration_min, word_count FROM reads');
}

export async function readById(id: string): Promise<Read | null> {
  const db = await getDb();
  return db.getFirstAsync<Read>(
    `SELECT r.id, r.kind, r.duration_min, r.word_count, r.body_md, r.locator,
            b.title AS source_title, b.author AS source_author, b.translator AS source_translator
     FROM reads r LEFT JOIN books b ON b.id = r.source_work_id WHERE r.id = ?`,
    id,
  );
}
