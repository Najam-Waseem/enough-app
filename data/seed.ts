import type { SQLiteDatabase } from 'expo-sqlite';
import seed from '../content/quotes.seed.json';

// INSERT OR IGNORE: safe on every launch, never overwrites existing rows.
export async function seedQuotes(db: SQLiteDatabase) {
  await db.withExclusiveTransactionAsync(async (tx) => {
    for (const q of seed.quotes) {
      await tx.runAsync(
        `INSERT OR IGNORE INTO quotes
         (id, text, author, work_id, locator, translator, edition_year, categories, status, verified_against, license)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        q.id, q.text, q.author, q.work, q.locator, q.translator, q.edition_year,
        JSON.stringify(q.categories), q.status, q.verified_against, q.license,
      );
    }
  });
}
