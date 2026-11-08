import * as SQLite from 'expo-sqlite';
import { migrations } from './migrations';
import { fixFeedCase, seedContent } from './seed';

let opened: Promise<SQLite.SQLiteDatabase> | null = null;

// Opens the database once, runs pending migrations, seeds on first launch.
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  opened ??= (async () => {
    const db = await SQLite.openDatabaseAsync('enough.db');
    await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    for (let v = row?.user_version ?? 0; v < migrations.length; v++) {
      await db.withExclusiveTransactionAsync(async (tx) => {
        await tx.execAsync(migrations[v]);
        await tx.execAsync(`PRAGMA user_version = ${v + 1}`);
      });
    }
    await seedContent(db);
    await fixFeedCase(db);
    return db;
  })();
  return opened;
}
