import type { SQLiteDatabase } from 'expo-sqlite';
import { fixCase } from '@/core/quoteFeed';
import quoteSeed from '../content/quotes.seed.json';
import modernSeed from '../content/quotes.modern.json';
import attributedSeed from '../content/quotes.attributed.json';
import historicalSeed from '../content/quotes.historical.json';
import readSeed from '../content/reads.seed.json';
import promptSeed from '../content/prompts.seed.json';

// Safe on every launch. Quotes follow the bundled files; reads and prompts are insert-or-ignore.
export async function seedContent(db: SQLiteDatabase) {
  await db.withExclusiveTransactionAsync(async (tx) => {
    for (const q of [...quoteSeed.quotes, ...modernSeed.quotes, ...attributedSeed.quotes, ...historicalSeed.quotes]) {
      // Hand-picked quotes follow the bundled files, so a corrected quote reaches phones that already have it.
      await tx.runAsync(
        `INSERT INTO quotes
         (id, text, author, work_id, locator, translator, edition_year, categories, status, verified_against, license)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)
         ON CONFLICT(id) DO UPDATE SET text = excluded.text, author = excluded.author, work_id = excluded.work_id,
           locator = excluded.locator, translator = excluded.translator, edition_year = excluded.edition_year,
           categories = excluded.categories, status = excluded.status,
           verified_against = excluded.verified_against, license = excluded.license`,
        q.id, q.text, q.author, q.work, q.locator, q.translator, q.edition_year,
        JSON.stringify(q.categories), q.status, q.verified_against, q.license,
      );
    }
    for (const r of readSeed.reads) {
      await tx.runAsync(
        `INSERT OR IGNORE INTO reads
         (id, kind, duration_min, word_count, body_md, source_work_id, origin, drafted_by, human_reviewed)
         VALUES (?,?,?,?,?,?,?,?,?)`,
        r.id, r.kind, r.duration_min, r.word_count, r.body_md, null, 'original', 'claude', 0,
      );
    }
    for (const p of promptSeed.prompts) {
      await tx.runAsync('INSERT OR IGNORE INTO prompts (id, kind, text) VALUES (?,?,?)', p.id, p.kind, p.text);
    }
  });
}

// Runs once: some feed quotes were stored in Title Case. Same row ids, so saves and recall cards are unaffected.
export async function fixFeedCase(db: SQLiteDatabase) {
  if (await db.getFirstAsync("SELECT 1 FROM settings WHERE key = 'feed_case_v1'")) return;
  const rows = await db.getAllAsync<{ id: string; text: string }>(`SELECT id, text FROM quotes WHERE categories LIKE '%"feed"%'`);
  const fixed = fixCase(rows.map((r) => r.text));
  await db.withExclusiveTransactionAsync(async (tx) => {
    for (let i = 0; i < rows.length; i++)
      if (fixed[i] !== rows[i].text) await tx.runAsync('UPDATE quotes SET text = ? WHERE id = ?', fixed[i], rows[i].id);
    await tx.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('feed_case_v1', '1')");
  });
}
