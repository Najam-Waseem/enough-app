import { addDays } from './dates';

export type WeekInput = {
  today: string; // 'YYYY-MM-DD'
  sessions: { date: string; minutes_read: number; completed: number }[];
  reviews: { rating: string; ts: number }[]; // ts in ms
  urges: { choice: string; ts: number }[];
};

export type Week = {
  from: string;
  to: string;
  daysFinished: number;
  minutesRead: number;
  recalled: number;
  rated: { got: number; partly: number; again: number };
  urgeTotal: number;
  urgeChoices: Record<string, number>;
  // Urge presses where you picked read, breathe or close instead of skipping or leaving.
  urgeActed: number;
};

// The seven days ending today, today included. A timestamp counts when its local date falls in the window.
export function weeklyReview(w: WeekInput, localDateOf: (ts: number) => string): Week {
  const from = addDays(w.today, -6);
  const inWeek = (date: string) => date >= from && date <= w.today;
  const done = w.sessions.filter((s) => inWeek(s.date));
  const reviews = w.reviews.filter((r) => inWeek(localDateOf(r.ts)));
  const urges = w.urges.filter((u) => inWeek(localDateOf(u.ts)));

  const rated = { got: 0, partly: 0, again: 0 };
  for (const r of reviews) if (r.rating in rated) rated[r.rating as keyof typeof rated]++;
  const urgeChoices: Record<string, number> = {};
  for (const u of urges) urgeChoices[u.choice] = (urgeChoices[u.choice] ?? 0) + 1;

  return {
    from,
    to: w.today,
    daysFinished: done.filter((s) => s.completed === 1).length,
    minutesRead: Math.round(done.reduce((n, s) => n + s.minutes_read, 0)),
    recalled: reviews.length,
    rated,
    urgeTotal: urges.length,
    urgeChoices,
    urgeActed: ['read', 'breathe', 'close'].reduce((n, k) => n + (urgeChoices[k] ?? 0), 0),
  };
}
