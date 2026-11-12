import { getDb } from '../db';

// Where you stopped in a book: the chapter, and the place in it (see core/readingPlace.ts; older rows hold pixels).
export type Position = { chapter: number; place: string };

export async function allPositions(): Promise<Record<string, Position>> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ book_id: string; chapter_id: string; position: string }>('SELECT book_id, chapter_id, position FROM reading_position');
  return Object.fromEntries(rows.map((r) => [r.book_id, { chapter: Number(r.chapter_id), place: r.position ?? '' }]));
}

export async function loadPosition(bookId: string): Promise<Position | null> {
  return (await allPositions())[bookId] ?? null;
}

export async function savePosition(bookId: string, chapter: number, place: string) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO reading_position (book_id, chapter_id, position, updated_at) VALUES (?, ?, ?, ?)',
    bookId, String(chapter), place, Date.now(),
  );
}
