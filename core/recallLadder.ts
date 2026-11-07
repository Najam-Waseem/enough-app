import { addDays } from './dates';

// Settled in docs/decisions.md. Step 0 is "step 1" (1 day).
export const LADDER_DAYS = [1, 3, 7, 14, 30, 60, 120] as const;
export type Rating = 'got' | 'partly' | 'again';

export function nextStep(step: number, rating: Rating): number {
  if (rating === 'got') return Math.min(step + 1, LADDER_DAYS.length - 1);
  if (rating === 'again') return 0;
  return step; // partly holds
}

export function nextDue(from: string, step: number): string {
  return addDays(from, LADDER_DAYS[step]);
}

// The new step and due date after rating a card on `today`.
export function applyRating(step: number, rating: Rating, today: string): { step: number; due: string } {
  const s = nextStep(step, rating);
  return { step: s, due: nextDue(today, s) };
}
