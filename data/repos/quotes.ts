import { getDb } from '../db';

export type Quote = { id: string; text: string; author: string; work_id: string | null; locator: string; status: string };

// Release builds take verified quotes only (docs/content-spec.md). Dev builds also take unchecked ones.
export async function deckQuotes(): Promise<Quote[]> {
  const db = await getDb();
  const statuses = __DEV__ ? ['verified', 'paraphrase', 'unchecked'] : ['verified', 'paraphrase'];
  return db.getAllAsync<Quote>(
    `SELECT id, text, author, work_id, locator, status FROM quotes WHERE status IN (${statuses.map(() => '?').join(',')})`,
    ...statuses,
  );
}
