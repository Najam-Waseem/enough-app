import { getDb } from '../db';

export async function countQuotes(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM quotes');
  return row?.n ?? 0;
}
