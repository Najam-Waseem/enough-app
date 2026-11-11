// Migration 0006: the news edition (v1.2). Feeds with their caching headers, the items fetched from them,
// and which items went into each day's edition. session_items also records finishing the news;
// SQLite can't change a CHECK in place, so that table is rebuilt as in 0003.
export const sql = `
CREATE TABLE feeds (
  id TEXT PRIMARY KEY, url TEXT NOT NULL, source TEXT NOT NULL,
  topic TEXT NOT NULL CHECK (topic IN ('ai','economy')),
  etag TEXT, last_modified TEXT, fetched_at INTEGER
);
CREATE TABLE digest_items (
  id TEXT PRIMARY KEY, feed_id TEXT NOT NULL REFERENCES feeds(id),
  title TEXT NOT NULL, link TEXT NOT NULL, snippet TEXT,
  published_at INTEGER, fetched_at INTEGER NOT NULL
);
CREATE INDEX idx_digest_fetched ON digest_items(fetched_at);
CREATE TABLE news_editions (
  date TEXT NOT NULL, item_id TEXT NOT NULL REFERENCES digest_items(id), position INTEGER NOT NULL,
  PRIMARY KEY (date, item_id)
);

CREATE TABLE session_items_new (
  date TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('quote_shown','read_done','deck_done','recall_done','news_done')),
  ref_id TEXT NOT NULL,
  ts INTEGER NOT NULL,
  PRIMARY KEY (date, kind, ref_id)
);
INSERT INTO session_items_new SELECT date, kind, ref_id, ts FROM session_items;
DROP TABLE session_items;
ALTER TABLE session_items_new RENAME TO session_items;
CREATE INDEX idx_session_items_kind_date ON session_items(kind, date);
`;
