import { RESTART_AFTER_MS, shouldRestart } from './resume';

const t = Date.UTC(2026, 10, 11, 12);

test('a short trip away keeps your place', () => {
  expect(shouldRestart(t, '2026-11-11', t + 60_000, '2026-11-11')).toBe(false);
});

test('a real break starts again on Today', () => {
  expect(shouldRestart(t, '2026-11-11', t + RESTART_AFTER_MS, '2026-11-11')).toBe(true);
});

test('a new day starts again, even after a minute', () => {
  expect(shouldRestart(t, '2026-11-11', t + 60_000, '2026-11-12')).toBe(true);
});
