// Migration 0001. Never edit once it has run: add 0002 instead.
// Kept as a .ts string because Metro does not bundle .sql files by default.
export const sql = `
CREATE TABLE quotes (
  id TEXT PRIMARY KEY, text TEXT NOT NULL, author TEXT NOT NULL,
  work_id TEXT, locator TEXT NOT NULL, translator TEXT,
  edition_year INTEGER, categories TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('unchecked','verified','paraphrase','disputed','misattributed')),
  verified_against TEXT NOT NULL, license TEXT NOT NULL
);
CREATE TABLE books (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, author TEXT NOT NULL,
  translator TEXT, original_pub_year INTEGER, translation_year INTEGER,
  pd_basis TEXT NOT NULL, source_site TEXT NOT NULL, source_url TEXT NOT NULL,
  sha256 TEXT, categories TEXT
);
CREATE TABLE chapters (
  id TEXT PRIMARY KEY, book_id TEXT NOT NULL REFERENCES books(id),
  ord INTEGER NOT NULL, title TEXT, word_count INTEGER, body_path TEXT NOT NULL
);
CREATE TABLE reads (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, duration_min INTEGER NOT NULL,
  word_count INTEGER NOT NULL, body_md TEXT NOT NULL, source_work_id TEXT,
  origin TEXT NOT NULL, drafted_by TEXT, human_reviewed INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE prompts (id TEXT PRIMARY KEY, kind TEXT NOT NULL, text TEXT NOT NULL);

CREATE TABLE saved (id INTEGER PRIMARY KEY, ref_type TEXT NOT NULL, ref_id TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE highlights (id INTEGER PRIMARY KEY, ref_type TEXT NOT NULL, ref_id TEXT NOT NULL, anchor TEXT NOT NULL, text TEXT NOT NULL, note TEXT, created_at INTEGER NOT NULL);
CREATE TABLE journal_entries (id INTEGER PRIMARY KEY, prompt_id TEXT, body TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE checkins (id INTEGER PRIMARY KEY, date TEXT NOT NULL, kind TEXT NOT NULL, text TEXT);
CREATE TABLE sessions (id INTEGER PRIMARY KEY, date TEXT NOT NULL UNIQUE, minutes_read REAL NOT NULL DEFAULT 0, items_done INTEGER NOT NULL DEFAULT 0, completed INTEGER NOT NULL DEFAULT 0);
CREATE TABLE urge_events (id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, choice TEXT NOT NULL, seconds_paused INTEGER NOT NULL);
CREATE TABLE srs_cards (id INTEGER PRIMARY KEY, ref_type TEXT NOT NULL, ref_id TEXT NOT NULL, step INTEGER NOT NULL DEFAULT 0, due TEXT NOT NULL, last_rating TEXT, retired INTEGER NOT NULL DEFAULT 0);
CREATE TABLE reviews (id INTEGER PRIMARY KEY, srs_card_id INTEGER NOT NULL REFERENCES srs_cards(id), ts INTEGER NOT NULL, rating TEXT NOT NULL, recall_text TEXT);
CREATE TABLE reading_position (book_id TEXT PRIMARY KEY, chapter_id TEXT, position TEXT, updated_at INTEGER NOT NULL);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE INDEX idx_srs_due ON srs_cards(due) WHERE retired = 0;
CREATE INDEX idx_urge_ts ON urge_events(ts);
`;
