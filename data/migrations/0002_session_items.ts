// Migration 0002: what was shown or finished on each day. Feeds the 14-day no-repeat rule,
// the unseen-read pick and today's progress. (The v1.2 news tables move to 0003.)
export const sql = `
CREATE TABLE session_items (
  date TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('quote_shown','read_done','deck_done')),
  ref_id TEXT NOT NULL,
  ts INTEGER NOT NULL,
  PRIMARY KEY (date, kind, ref_id)
);
CREATE INDEX idx_session_items_kind_date ON session_items(kind, date);
`;
