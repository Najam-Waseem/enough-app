// Highlights are a whole paragraph (base anchor, e.g. 'p3' in a read or 'c2p3' in a book) or one sentence of it
// ('p3s1'). Old highlights are all whole paragraphs and keep working.

// A paragraph's sentences, split after . ! or ? (and a closing quote) when the next one starts with a capital.
// Joining them with single spaces gives the paragraph back.
export function sentences(text: string): string[] {
  return text.split(/(?<=[.!?]["”’']?)\s+(?=["“‘']?[A-Z])/);
}

export const sentenceAnchor = (base: string, i: number) => `${base}s${i}`;

// Is sentence i of the paragraph shown as highlighted, by itself or because the whole paragraph is?
export function isMarked(marked: string[], base: string, i: number): boolean {
  return marked.includes(base) || marked.includes(sentenceAnchor(base, i));
}
