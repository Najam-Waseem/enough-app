import type { SQLiteDatabase } from 'expo-sqlite';
import { fixCase } from '@/core/quoteFeed';
import quoteSeed from '../content/quotes.seed.json';
import modernSeed from '../content/quotes.modern.json';
import attributedSeed from '../content/quotes.attributed.json';
import historicalSeed from '../content/quotes.historical.json';
import readSeed from '../content/reads.seed.json';
import excerptSeed from '../content/reads.excerpts.json';
import bookSeed from '../content/books.seed.json';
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
    for (const b of bookSeed.books) {
      await tx.runAsync(
        `INSERT INTO books (id, title, author, translator, original_pub_year, translation_year, pd_basis, source_site, source_url, sha256, categories)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)
         ON CONFLICT(id) DO UPDATE SET title = excluded.title, author = excluded.author, translator = excluded.translator,
           pd_basis = excluded.pd_basis, source_site = excluded.source_site, source_url = excluded.source_url,
           sha256 = excluded.sha256, categories = excluded.categories`,
        b.id, b.title, b.author, b.translator, b.original_pub_year, b.translation_year, b.pd_basis, b.source_site, b.source_url, b.sha256, JSON.stringify(b.categories),
      );
    }
    // Reads follow the bundled files too. r001 is original writing; the rest are excerpts from the books above.
    for (const r of [...readSeed.reads, ...excerptSeed.reads]) {
      const x = r as typeof r & { source_work_id?: string; origin?: string; drafted_by?: string; locator?: string };
      await tx.runAsync(
        `INSERT INTO reads (id, kind, duration_min, word_count, body_md, source_work_id, origin, drafted_by, human_reviewed, locator)
         VALUES (?,?,?,?,?,?,?,?,0,?)
         ON CONFLICT(id) DO UPDATE SET kind = excluded.kind, duration_min = excluded.duration_min, word_count = excluded.word_count,
           body_md = excluded.body_md, source_work_id = excluded.source_work_id, origin = excluded.origin,
           drafted_by = excluded.drafted_by, locator = excluded.locator`,
        x.id, x.kind, x.duration_min, x.word_count, x.body_md, x.source_work_id ?? null, x.origin ?? 'original', x.drafted_by ?? 'claude', x.locator ?? null,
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
