import { measureWpm, minutesFor, validWpm, WPM_MAX, WPM_MIN } from './readingSpeed';

test('one timed reading gives words a minute, rounded to 5', () => {
  expect(measureWpm(170, 60_000)).toBe(170);
  expect(measureWpm(170, 45_000)).toBe(225);
});

test('a reading that was skimmed or empty is not kept', () => {
  expect(measureWpm(170, 10_000)).toBeNull();
  expect(measureWpm(0, 60_000)).toBeNull();
});

test('results stay inside the range', () => {
  expect(measureWpm(170, 300_000)).toBe(WPM_MIN);
  expect(measureWpm(170, 16_000)).toBe(WPM_MAX);
});

test('minutes are whole and at least one', () => {
  expect(minutesFor(170, 200)).toBe(1);
  expect(minutesFor(60, 400)).toBe(1);
  expect(minutesFor(780, 150)).toBe(5);
});

test('stored speeds are checked', () => {
  expect(validWpm(200)).toBe(true);
  expect(validWpm(99)).toBe(false);
  expect(validWpm(212.5)).toBe(false);
});
