import { LADDER_DAYS, nextDue, nextStep } from './recallLadder';
import { addDays, weekStart } from './dates';

describe('recall ladder', () => {
  it('got moves up one step and stops at the top', () => {
    expect(nextStep(0, 'got')).toBe(1);
    expect(nextStep(5, 'got')).toBe(6);
    expect(nextStep(6, 'got')).toBe(6);
  });

  it('partly holds the step', () => {
    for (let s = 0; s < LADDER_DAYS.length; s++) expect(nextStep(s, 'partly')).toBe(s);
  });

  it('again returns to step 1 (index 0)', () => {
    expect(nextStep(4, 'again')).toBe(0);
    expect(nextStep(0, 'again')).toBe(0);
  });

  it('due dates follow 1, 3, 7, 14, 30, 60, 120 days', () => {
    expect(LADDER_DAYS.map((_, s) => nextDue('2026-01-01', s))).toEqual([
      '2026-01-02', '2026-01-04', '2026-01-08', '2026-01-15', '2026-01-31', '2026-03-02', '2026-05-01',
    ]);
  });

  it('crosses month and year ends', () => {
    expect(nextDue('2026-01-31', 0)).toBe('2026-02-01');
    expect(nextDue('2026-12-30', 1)).toBe('2027-01-02');
    expect(nextDue('2028-02-28', 0)).toBe('2028-02-29'); // leap year
  });
});

describe('dates', () => {
  it('weekStart is the Monday', () => {
    expect(weekStart('2026-11-06')).toBe('2026-11-02'); // Friday
    expect(weekStart('2026-11-02')).toBe('2026-11-02'); // Monday
    expect(weekStart('2026-11-08')).toBe('2026-11-02'); // Sunday
  });

  it('addDays goes backwards too', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});
