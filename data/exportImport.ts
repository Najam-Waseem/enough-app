import { BACKUP_SETTING_KEYS, BACKUP_TABLES, buildBackup, countRows, TABLE_ORDER, type Backup, type BackupTable, type Row } from '@/core/backup';
import { getDb } from './db';

export async function exportBackup(): Promise<Backup> {
  const db = await getDb();
  const tables = {} as Record<BackupTable, Row[]>;
  for (const t of TABLE_ORDER) tables[t] = await db.getAllAsync<Row>(`SELECT ${BACKUP_TABLES[t].join(', ')} FROM ${t}`);
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    `SELECT key, value FROM settings WHERE key IN (${BACKUP_SETTING_KEYS.map(() => '?').join(',')})`,
    ...BACKUP_SETTING_KEYS,
  );
  return buildBackup(tables, Object.fromEntries(rows.map((r) => [r.key, r.value])), new Date());
}

// What a phone must be free of before a backup goes in: anything you have made.
const OWN_DATA: BackupTable[] = ['saved', 'highlights', 'journal_entries', 'sessions', 'urge_events', 'srs_cards', 'reviews'];

// Adds the backup's rows. It never overwrites and never deletes, so the review log is safe;
// for that reason it only runs on a phone that has none of your own data yet.
export async function restoreBackup(b: Backup): Promise<{ ok: true; added: number } | { ok: false; reason: string }> {
  const db = await getDb();
  for (const t of OWN_DATA) {
    const row = await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t}`);
    if ((row?.n ?? 0) > 0) return { ok: false, reason: 'This phone already has your data. A backup can only be restored into a fresh install, so nothing is overwritten.' };
  }
  await db.withExclusiveTransactionAsync(async (tx) => {
    for (const t of TABLE_ORDER) {
      const cols = BACKUP_TABLES[t];
      for (const r of b.tables[t]) {
        await tx.runAsync(`INSERT OR IGNORE INTO ${t} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`, ...cols.map((c) => r[c]));
      }
    }
    for (const [key, value] of Object.entries(b.settings)) {
      await tx.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
    }
  });
  return { ok: true, added: countRows(b) };
}
