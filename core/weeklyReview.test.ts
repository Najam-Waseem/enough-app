import { localDate } from './dates';
import { weeklyReview } from './weeklyReview';

const at = (date: string, hour = 12) => new Date(`${date}T${String(hour).padStart(2, '0')}:00:00`).getTime();
const dateOf = (ts: number) => localDate(new Date(ts));

describe('weekly review', () => {
  const today = '2026-11-09';

  it('is all zero with no data', () => {
    const w = weeklyReview({ today, sessions: [], reviews: [], urges: [] }, dateOf);
    expect(w).toMatchObject({ from: '2026-11-03', to: today, daysFinished: 0, minutesRead: 0, recalled: 0, urgeTotal: 0, urgeActed: 0 });
  });

  it('counts finished days and minutes inside the seven days only', () => {
    const w = weeklyReview(
      {
        today,
        sessions: [
          { date: '2026-11-02', minutes_read: 9, completed: 1 }, // eight days ago: outside
          { date: '2026-11-03', minutes_read: 5, completed: 1 }, // first day of the window
          { date: '2026-11-07', minutes_read: 1.4, completed: 0 },
          { date: '2026-11-09', minutes_read: 2, completed: 1 },
        ],
        reviews: [],
        urges: [],
      },
      dateOf,
    );
    expect(w.daysFinished).toBe(2);
    expect(w.minutesRead).toBe(8); // 5 + 1.4 + 2, rounded
  });

  it('splits recall ratings and ignores old reviews', () => {
    const w = weeklyReview(
      {
        today,
        sessions: [],
        reviews: [
          { rating: 'got', ts: at('2026-11-09') },
          { rating: 'got', ts: at('2026-11-05') },
          { rating: 'partly', ts: at('2026-11-04') },
          { rating: 'again', ts: at('2026-11-03', 1) },
          { rating: 'got', ts: at('2026-11-01') }, // outside
        ],
        urges: [],
      },
      dateOf,
    );
    expect(w.recalled).toBe(4);
    expect(w.rated).toEqual({ got: 2, partly: 1, again: 1 });
  });

  it('counts urge presses by choice and how many acted', () => {
    const w = weeklyReview(
      {
        today,
        sessions: [],
        reviews: [],
        urges: [
          { choice: 'breathe', ts: at('2026-11-09') },
          { choice: 'breathe', ts: at('2026-11-08') },
          { choice: 'read', ts: at('2026-11-07') },
          { choice: 'skip', ts: at('2026-11-06') },
          { choice: 'back', ts: at('2026-11-05') },
          { choice: 'close', ts: at('2026-11-04') },
          { choice: 'skip', ts: at('2026-10-20') }, // outside
        ],
      },
      dateOf,
    );
    expect(w.urgeTotal).toBe(6);
    expect(w.urgeChoices).toEqual({ breathe: 2, read: 1, skip: 1, back: 1, close: 1 });
    expect(w.urgeActed).toBe(4);
  });
});
