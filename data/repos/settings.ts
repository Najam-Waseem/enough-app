import { parseSettings, SETTING_KEYS } from '@/core/settings';
import type { Settings } from '@/core/sessionPlanner';
import { getDb } from '../db';

export async function loadSettings(): Promise<Settings> {
  const db = await getDb();
  const keys = Object.values(SETTING_KEYS);
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    `SELECT key, value FROM settings WHERE key IN (${keys.map(() => '?').join(',')})`,
    ...keys,
  );
  return parseSettings(Object.fromEntries(rows.map((r) => [r.key, r.value])));
}

export async function saveSetting(name: keyof typeof SETTING_KEYS, value: number) {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', SETTING_KEYS[name], String(value));
}
