// Usage: node tools/make-books.mjs   Writes content/books.seed.json from the Gutenberg texts in tools/.cache,
// recording the SHA-256 of each file so a later change to the source is noticed.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const BOOKS = [
  { id: 'b001', pg: 15877, title: 'Thoughts of Marcus Aurelius Antoninus (Meditations)', author: 'Marcus Aurelius', translator: 'George Long', categories: ['stoic'] },
  { id: 'b002', pg: 205, title: 'Walden', author: 'Henry David Thoreau', translator: null, categories: ['transcendentalist'] },
  { id: 'b003', pg: 2944, title: 'Essays: First Series', author: 'Ralph Waldo Emerson', translator: null, categories: ['transcendentalist'] },
  { id: 'b004', pg: 45109, title: 'The Enchiridion', author: 'Epictetus', translator: 'Thomas Wentworth Higginson', categories: ['stoic'] },
  { id: 'b005', pg: 64576, title: 'Minor Dialogues, with the Dialogue on Clemency', author: 'Seneca', translator: 'Aubrey Stewart', categories: ['stoic'] },
  { id: 'b006', pg: 1656, title: 'Apology', author: 'Plato', translator: 'Benjamin Jowett', categories: ['historical'] },
  { id: 'b007', pg: 13060, title: 'The Persian Literature, Volume 2 (includes The Gulistan)', author: "Sa'di", translator: 'James Ross', categories: ['historical', 'muslim'] },
  { id: 'b008', pg: 58977, title: 'The Confessions of Al Ghazzali', author: 'Al-Ghazali', translator: 'Claud Field', categories: ['historical', 'muslim'] },
  { id: 'b009', pg: 43855, title: "Franklin's Way to Wealth", author: 'Benjamin Franklin', translator: null, categories: ['historical'] },
  { id: 'b010', pg: 23, title: 'Narrative of the Life of Frederick Douglass', author: 'Frederick Douglass', translator: null, categories: ['historical'] },
  { id: 'b011', pg: 8, title: "Abraham Lincoln's Second Inaugural Address", author: 'Abraham Lincoln', translator: null, categories: ['historical'] },
  { id: 'b013', pg: 10661, title: 'A Selection from the Discourses of Epictetus', author: 'Epictetus', translator: 'George Long', categories: ['stoic'] },
  { id: 'b014', pg: 3794, title: 'On Benefits', author: 'Seneca', translator: 'Aubrey Stewart', categories: ['stoic'] },
  { id: 'b015', pg: 3330, title: 'The Analects of Confucius', author: 'Confucius', translator: 'James Legge', categories: ['historical'] },
  { id: 'b012', pg: 74883, title: 'Poems from the Divan of Hafiz', author: 'Hafiz', translator: 'Gertrude Lowthian Bell', categories: ['historical', 'muslim'] },
];

const books = BOOKS.map((b) => ({
  id: b.id,
  title: b.title,
  author: b.author,
  translator: b.translator,
  original_pub_year: null,
  translation_year: null,
  pd_basis: `Project Gutenberg #${b.pg}. Written and translated well before 1931 by authors and translators who died before 1976; the exact dates are not stated in the Gutenberg text and have not been checked`,
  source_site: 'Project Gutenberg',
  source_url: `https://www.gutenberg.org/cache/epub/${b.pg}/pg${b.pg}.txt`,
  sha256: createHash('sha256').update(readFileSync(`tools/.cache/pg${b.pg}.txt`)).digest('hex'),
  categories: b.categories,
}));
writeFileSync('content/books.seed.json', JSON.stringify({ _note: 'Books that reads are cut from. Source text from Project Gutenberg; sha256 is of the file as downloaded on 9 Nov 2026.', books }, null, 2) + '\n');
console.log(books.length, 'books written');
