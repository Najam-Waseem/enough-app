import { addDays, localDate } from '@/core/dates';
import { streak, type Streak } from '@/core/streak';
import { weeklyReview, type Week } from '@/core/weeklyReview';
import { getDb } from '../db';
import { completedDates } from './sessions';

// Reads a little wider than seven days; weeklyReview() keeps only the days that count.
export async function loadWeek(today: string): Promise<{ week: Week; streak: Streak }> {
  const db = await getDb();
  const [y, m, d] = addDays(today, -8).split('-').map(Number);
  const since = new Date(y, m - 1, d).getTime();
  const [sessions, reviews, urges, done] = await Promise.all([
    db.getAllAsync<{ date: string; minutes_read: number; completed: number }>('SELECT date, minutes_read, completed FROM sessions WHERE date >= ?', addDays(today, -8)),
    db.getAllAsync<{ rating: string; ts: number }>('SELECT rating, ts FROM reviews WHERE ts >= ?', since),
    db.getAllAsync<{ choice: string; ts: number }>('SELECT choice, ts FROM urge_events WHERE ts >= ?', since),
    completedDates(),
  ]);
  return {
    week: weeklyReview({ today, sessions, reviews, urges }, (ts) => localDate(new Date(ts))),
    streak: streak(done, today),
  };
}
