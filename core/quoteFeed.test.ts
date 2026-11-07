import { parseFeed } from './quoteFeed';

const q = (id: unknown, quote: unknown, author: unknown) => ({ id, quote, author });

describe('parseFeed', () => {
  it('keeps good quotes and prefixes the id', () => {
    expect(parseFeed({ quotes: [q(7, ' Be the change you seek. ', 'Someone')] })).toEqual([
      { id: 'f7', text: 'Be the change you seek.', author: 'Someone' },
    ]);
  });

  it('drops malformed items, empty authors, too short and too long quotes', () => {
    const long = Array(61).fill('word').join(' ');
    const out = parseFeed({
      quotes: [q('1', 'Wrong id type here', 'A'), q(2, 42, 'A'), q(3, 'No author here', ''), q(4, 'Two words', 'A'), q(5, long, 'A'), null, q(6, 'Fine quote here', 'A')],
    });
    expect(out.map((x) => x.id)).toEqual(['f6']);
  });

  it('drops repeated text', () => {
    expect(parseFeed({ quotes: [q(1, 'Same words here', 'A'), q(2, 'Same words here', 'B')] })).toHaveLength(1);
  });

  it('survives garbage input', () => {
    expect(parseFeed(null)).toEqual([]);
    expect(parseFeed({ quotes: 'nope' })).toEqual([]);
    expect(parseFeed(undefined)).toEqual([]);
  });
});
