import { getDb } from '../db';

export type Quote = { id: string; text: string; author: string; work_id: string | null; locator: string; status: string };

// Everything except disputed and misattributed lines. Unchecked feed quotes carry an "Unverified" label.
export async function deckQuotes(): Promise<Quote[]> {
  const db = await getDb();
  return db.getAllAsync<Quote>(
    "SELECT id, text, author, work_id, locator, status FROM quotes WHERE status IN ('verified','paraphrase','unchecked')",
  );
}
