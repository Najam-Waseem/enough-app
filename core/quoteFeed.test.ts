import { parseFeed, parseZenFeed } from './quoteFeed';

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

import { fixCase } from './quoteFeed';

describe('fixCase', () => {
  it('turns Title Case into sentence case', () => {
    expect(fixCase(['Intellectuals Solve Problems, Geniuses Prevent Them.'])).toEqual(['Intellectuals solve problems, geniuses prevent them.']);
  });

  it('keeps words other quotes capitalise mid-sentence, with possessives', () => {
    const out = fixCase(['Trust in God and be patient.', 'Rely on God when you are tired.', "Trust In God's Plan And Be Patient With Everything Always."]);
    expect(out[2]).toBe("Trust in God's plan and be patient with everything always.");
  });

  it('keeps I and I\'m, and capitalises each sentence start', () => {
    expect(fixCase(["Whatever I Do Today I Will Do Well. Then I'm Resting Always Tonight."])).toEqual(["Whatever I do today I will do well. Then I'm resting always tonight."]);
  });

  it('one stray capital elsewhere does not make a common word a name', () => {
    const out = fixCase(['What Is The Meaning of it?', 'See the sky and the sea.', 'Hold the line and the door.', 'Keep Calm And Carry On Through Every Storm.']);
    expect(out[3]).toBe('Keep calm and carry on through every storm.');
  });

  it('leaves normal quotes alone', () => {
    const normal = ['Be the change you seek.', 'Nothing can bring you peace but yourself.', 'The Bay of Bengal is hit by cyclones.'];
    expect(fixCase(normal)).toEqual(normal);
  });
});

describe('parseZenFeed', () => {
  test('takes text and author, gives a stable id from the text', () => {
    const a = parseZenFeed([{ q: 'The truth is heavy, therefore few care to carry it.', a: 'Winston Churchill', c: '51', h: '' }]);
    const b = parseZenFeed([{ q: 'The truth is heavy, therefore few care to carry it.', a: 'Somebody', c: '51', h: '' }]);
    expect(a).toHaveLength(1);
    expect(a[0].author).toBe('Winston Churchill');
    expect(a[0].id).toMatch(/^z[0-9a-z]+$/);
    expect(a[0].id).toBe(b[0].id);
  });
  test('drops the rate-limit notice and anything malformed', () => {
    expect(parseZenFeed([{ q: 'Too many requests. Obtain an auth key for unlimited access.', a: 'zenquotes.io' }])).toEqual([]);
    expect(parseZenFeed({ quotes: [] })).toEqual([]);
    expect(parseZenFeed([{ q: 3, a: 'x' }])).toEqual([]);
  });
});
