import { checkinDate, checkinFor } from './checkin';

test('morning, then nothing in the afternoon, then evening past midnight', () => {
  expect(checkinFor(3)).toBe('evening');
  expect(checkinFor(4)).toBe('morning');
  expect(checkinFor(11)).toBe('morning');
  expect(checkinFor(12)).toBeNull();
  expect(checkinFor(16)).toBeNull();
  expect(checkinFor(17)).toBe('evening');
  expect(checkinFor(23)).toBe('evening');
});

test('an evening line after midnight belongs to the day before', () => {
  expect(checkinDate(new Date(2026, 10, 12, 1, 30))).toBe('2026-11-11');
  expect(checkinDate(new Date(2026, 10, 12, 9, 0))).toBe('2026-11-12');
});
