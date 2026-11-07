import { streak } from './streak';

// November 2026: Mon 2, Mon 9, Mon 16.
describe('streak', () => {
  it('starts at zero with two freezes', () => {
    expect(streak([], '2026-11-06')).toEqual({ count: 0, freezesLeft: 2, welcomeBack: false });
  });

  it('counts completed days, including today', () => {
    expect(streak(['2026-11-02', '2026-11-03', '2026-11-04'], '2026-11-04').count).toBe(3);
  });

  it('today not done yet is not a miss', () => {
    expect(streak(['2026-11-02', '2026-11-03'], '2026-11-04')).toEqual({ count: 2, freezesLeft: 2, welcomeBack: false });
  });

  it('a missed day uses a freeze silently', () => {
    expect(streak(['2026-11-02', '2026-11-04'], '2026-11-04')).toEqual({ count: 2, freezesLeft: 1, welcomeBack: false });
  });

  it('with no freezes left: welcome back, count carries on, never zero', () => {
    const s = streak(['2026-11-02'], '2026-11-06'); // missed 3, 4, 5
    expect(s).toEqual({ count: 1, freezesLeft: 0, welcomeBack: true });
  });

  it('completing a day after the gap clears welcome back and keeps counting', () => {
    expect(streak(['2026-11-02', '2026-11-06'], '2026-11-06')).toEqual({ count: 2, freezesLeft: 0, welcomeBack: false });
  });

  it('freezes refill on Monday', () => {
    // Sat 7 and Sun 8 missed (two freezes in week of the 2nd), Monday 9 fresh week.
    const s = streak(['2026-11-05', '2026-11-06'], '2026-11-09');
    expect(s).toEqual({ count: 2, freezesLeft: 2, welcomeBack: false });
  });

  it('ignores dates in the future', () => {
    expect(streak(['2026-11-02', '2026-12-01'], '2026-11-02').count).toBe(1);
  });
});
