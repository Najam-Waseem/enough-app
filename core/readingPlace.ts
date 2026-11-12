// Where you are in a chapter: which paragraph is at the top of the screen and how far into it. Unlike a scroll
// offset in pixels, this lands on the same text after the text size or font changes.
export type Place = { para: number; frac: number };

// Stored in reading_position.position as 'p12:0.350'. Older rows hold a pixel offset, which still works.
export const encodePlace = (p: Place) => `p${p.para}:${p.frac.toFixed(3)}`;
export function decodePlace(raw: string | null | undefined): Place | { y: number } {
  const m = raw ? /^p(\d+):([\d.]+)$/.exec(raw) : null;
  if (m) return { para: Number(m[1]), frac: Math.min(1, Math.max(0, Number(m[2]))) };
  return { y: Number(raw) || 0 };
}

// tops and heights: each paragraph's layout in the scroll content, in order. y: the scroll offset.
export function placeAt(tops: number[], heights: number[], y: number): Place {
  let para = 0;
  while (para + 1 < tops.length && tops[para + 1] <= y) para++;
  const h = heights[para] || 1;
  return { para, frac: Math.min(1, Math.max(0, (y - (tops[para] ?? 0)) / h)) };
}

export function offsetOf(place: Place, tops: number[], heights: number[]): number | null {
  const top = tops[place.para];
  return top === undefined ? null : top + place.frac * (heights[place.para] ?? 0);
}
