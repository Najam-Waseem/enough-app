import { parsePrefs, parseSettings, PREF_KEYS, SETTING_KEYS, type Prefs } from '@/core/settings';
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

export async function loadPrefs(): Promise<Prefs> {
  const db = await getDb();
  const keys = Object.values(PREF_KEYS);
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    `SELECT key, value FROM settings WHERE key IN (${keys.map(() => '?').join(',')})`,
    ...keys,
  );
  return parsePrefs(Object.fromEntries(rows.map((r) => [r.key, r.value])));
}

export async function savePref(name: keyof typeof PREF_KEYS, value: string | number) {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', PREF_KEYS[name], String(value));
}
