import { getDb } from '../db';

// Where you stopped in a book: the chapter and how far down it you had scrolled.
export type Position = { chapter: number; y: number };

export async function allPositions(): Promise<Record<string, Position>> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ book_id: string; chapter_id: string; position: string }>('SELECT book_id, chapter_id, position FROM reading_position');
  return Object.fromEntries(rows.map((r) => [r.book_id, { chapter: Number(r.chapter_id), y: Number(r.position) || 0 }]));
}

export async function loadPosition(bookId: string): Promise<Position | null> {
  return (await allPositions())[bookId] ?? null;
}

export async function savePosition(bookId: string, chapter: number, y: number) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO reading_position (book_id, chapter_id, position, updated_at) VALUES (?, ?, ?, ?)',
    bookId, String(chapter), String(Math.round(y)), Date.now(),
  );
}
