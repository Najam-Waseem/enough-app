// Migration 0004: where in the source an excerpt comes from, shown under the read's title.
export const sql = `
ALTER TABLE reads ADD COLUMN locator TEXT;
`;
