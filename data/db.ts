import * as SQLite from 'expo-sqlite';
import { migrations } from './migrations';
import { fixFeedCase, seedContent } from './seed';

let opened: Promise<SQLite.SQLiteDatabase> | null = null;
let queue: Promise<unknown> = Promise.resolve();

// expo-sqlite runs each exclusive transaction on its own connection, and a second writer fails at once with
// "database is locked". Queue them, and let each wait for a busy database, so the start-up fetches never collide.
export function exclusive(db: SQLite.SQLiteDatabase, task: (tx: SQLite.SQLiteDatabase) => Promise<void>): Promise<void> {
  const run = queue.then(() =>
    db.withExclusiveTransactionAsync(async (tx) => {
      await tx.execAsync('PRAGMA busy_timeout = 5000');
      await task(tx);
    }),
  );
  queue = run.catch(() => {});
  return run;
}

// Opens the database once, runs pending migrations, seeds on first launch.
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  opened ??= (async () => {
    const db = await SQLite.openDatabaseAsync('enough.db');
    await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
    const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    for (let v = row?.user_version ?? 0; v < migrations.length; v++) {
      await exclusive(db, async (tx) => {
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
