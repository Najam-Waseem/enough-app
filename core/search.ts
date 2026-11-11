// Search rules. Results are capped per group and there is no "load more": search finds a thing, it is not a feed.
export const SEARCH_MIN = 2;
export const SEARCH_LIMIT = 10;

// The query as typed, trimmed and with runs of spaces closed up. Null when it is too short to search.
export function cleanQuery(raw: string): string | null {
  const q = raw.trim().replace(/\s+/g, ' ');
  return q.length >= SEARCH_MIN ? q : null;
}

// A LIKE pattern that matches the query anywhere, with SQL wildcards in the query taken literally (use ESCAPE '\').
export function likePattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
}

// "3 found" or "Showing 10 of 24" for a group header.
export function countLabel(shown: number, total: number): string {
  return total > shown ? `Showing ${shown} of ${total}` : `${total} found`;
}
