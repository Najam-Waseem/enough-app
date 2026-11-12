import { isMarked, sentenceAnchor, sentences } from './highlight';
import { decodePlace, encodePlace, offsetOf, placeAt } from './readingPlace';

test('sentences split at the end of each one and join back to the paragraph', () => {
  const p = 'Simplify, simplify. Our life is frittered away by detail! “Is it?” he asked. Yes.';
  const s = sentences(p);
  expect(s).toEqual(['Simplify, simplify.', 'Our life is frittered away by detail!', '“Is it?” he asked.', 'Yes.']);
  expect(s.join(' ')).toBe(p);
  expect(sentences('one line with no end')).toEqual(['one line with no end']);
});

test('a sentence is marked alone or with its whole paragraph', () => {
  expect(isMarked(['c2p3s1'], 'c2p3', 1)).toBe(true);
  expect(isMarked(['c2p3s1'], 'c2p3', 0)).toBe(false);
  expect(isMarked(['c2p3'], 'c2p3', 4)).toBe(true);
  expect(sentenceAnchor('p0', 2)).toBe('p0s2');
});

test('a place survives a change of text size', () => {
  const small = { tops: [0, 100, 250, 400], heights: [100, 150, 150, 100] };
  const large = { tops: [0, 140, 350, 560], heights: [140, 210, 210, 140] };
  const place = placeAt(small.tops, small.heights, 175); // halfway into paragraph 1
  expect(place).toEqual({ para: 1, frac: 0.5 });
  expect(offsetOf(place, large.tops, large.heights)).toBe(245); // halfway into the same paragraph, larger
});

test('places are stored as text; old pixel offsets still read', () => {
  expect(encodePlace({ para: 12, frac: 0.35 })).toBe('p12:0.350');
  expect(decodePlace('p12:0.350')).toEqual({ para: 12, frac: 0.35 });
  expect(decodePlace('1834')).toEqual({ y: 1834 });
  expect(decodePlace(null)).toEqual({ y: 0 });
});
