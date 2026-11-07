import { getDb } from '../db';

export type UrgeChoice = 'read' | 'breathe' | 'close' | 'skip' | 'back';

// One row per urge press, whatever happened next (CLAUDE.md rule).
export async function logUrge(choice: UrgeChoice, secondsPaused: number) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO urge_events (ts, choice, seconds_paused) VALUES (?, ?, ?)',
    Date.now(), choice, Math.round(secondsPaused),
  );
}
