import { getDb } from '../db';

export type Prompt = { id: string; text: string };
export type Entry = { id: number; body: string; created_at: number };

export async function journalPrompts(): Promise<Prompt[]> {
  const db = await getDb();
  return db.getAllAsync<Prompt>("SELECT id, text FROM prompts WHERE kind = 'journal' ORDER BY id");
}

export async function addEntry(promptId: string | null, body: string) {
  const db = await getDb();
  await db.runAsync('INSERT INTO journal_entries (prompt_id, body, created_at) VALUES (?, ?, ?)', promptId, body, Date.now());
}

export async function listEntries(): Promise<Entry[]> {
  const db = await getDb();
  return db.getAllAsync<Entry>('SELECT id, body, created_at FROM journal_entries ORDER BY created_at DESC');
}
