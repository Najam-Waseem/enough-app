import { addDays, weekStart } from './dates';

// Defaults from docs/decisions.md, to adjust after a few weeks of use.
export const FREEZES_PER_WEEK = 2;

export type Streak = { count: number; freezesLeft: number; welcomeBack: boolean };

// The count never goes down. A missed day uses a freeze (Monday-start weeks); with none left,
// the next visit says "Welcome back" and the count carries on. Today is never a missed day.
export function streak(completedDates: string[], today: string): Streak {
  const done = new Set(completedDates.filter((d) => d <= today));
  const used = new Map<string, number>();
  let count = 0;
  let welcomeBack = false;

  if (done.size > 0) {
    for (let d = [...done].sort()[0]; d < today; d = addDays(d, 1)) {
      if (done.has(d)) {
        count++;
        welcomeBack = false;
        continue;
      }
      const wk = weekStart(d);
      const n = used.get(wk) ?? 0;
      if (n < FREEZES_PER_WEEK) used.set(wk, n + 1);
      else welcomeBack = true;
    }
    if (done.has(today)) {
      count++;
      welcomeBack = false;
    }
  }

  return { count, freezesLeft: FREEZES_PER_WEEK - (used.get(weekStart(today)) ?? 0), welcomeBack };
}
