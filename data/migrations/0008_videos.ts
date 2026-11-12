// Migration 0008: the day's video. Videos from the channel feeds, with the length the player measured
// (null until measured) and whether YouTube let it play inside the app; then which video each day showed.
export const sql = `
CREATE TABLE videos (
  id TEXT PRIMARY KEY, channel_id TEXT NOT NULL, title TEXT NOT NULL,
  published_at INTEGER, fetched_at INTEGER NOT NULL,
  seconds INTEGER, embeddable INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE video_days (
  date TEXT PRIMARY KEY, video_id TEXT NOT NULL REFERENCES videos(id), done INTEGER NOT NULL DEFAULT 0
);
`;
