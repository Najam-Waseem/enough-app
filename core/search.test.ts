import { cleanQuery, countLabel, likePattern } from './search';

test('short or blank queries do not search', () => {
  expect(cleanQuery('')).toBeNull();
  expect(cleanQuery('  a ')).toBeNull();
  expect(cleanQuery('  time   enough ')).toBe('time enough');
});

test('wildcards in the query are taken literally', () => {
  expect(likePattern('50%')).toBe('%50\\%%');
  expect(likePattern('a_b')).toBe('%a\\_b%');
  expect(likePattern('c:\\x')).toBe('%c:\\\\x%');
});

test('count label says when results are capped', () => {
  expect(countLabel(3, 3)).toBe('3 found');
  expect(countLabel(10, 24)).toBe('Showing 10 of 24');
});
