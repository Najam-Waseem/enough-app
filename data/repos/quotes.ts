import { getDb } from '../db';

// feed: 1 for quotes that came from the public feed, 0 for hand-picked ones.
export type Quote = { id: string; text: string; author: string; work_id: string | null; locator: string; status: string; feed: number };

// Everything except disputed and misattributed lines. Unchecked quotes carry an "Unverified" label.
export async function deckQuotes(): Promise<Quote[]> {
  const db = await getDb();
  return db.getAllAsync<Quote>(
    `SELECT id, text, author, work_id, locator, status, (categories LIKE '%"feed"%') AS feed
     FROM quotes WHERE status IN ('verified','paraphrase','unchecked')`,
  );
}
