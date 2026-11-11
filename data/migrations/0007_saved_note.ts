// Migration 0007: a short note on a saved quote (R7). Highlights already have one.
export const sql = `
ALTER TABLE saved ADD COLUMN note TEXT;
`;
