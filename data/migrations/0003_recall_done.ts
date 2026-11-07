// Migration 0003: session_items also records finishing a recall set. SQLite can't change a CHECK
// in place, so the table is rebuilt with the same columns and the rows are copied across.
export const sql = `
CREATE TABLE session_items_new (
  date TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('quote_shown','read_done','deck_done','recall_done')),
  ref_id TEXT NOT NULL,
  ts INTEGER NOT NULL,
  PRIMARY KEY (date, kind, ref_id)
);
INSERT INTO session_items_new SELECT date, kind, ref_id, ts FROM session_items;
DROP TABLE session_items;
ALTER TABLE session_items_new RENAME TO session_items;
CREATE INDEX idx_session_items_kind_date ON session_items(kind, date);
`;
