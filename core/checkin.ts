import { localDate } from './dates';

// Check-ins (R9): one optional line in the morning and one in the evening. They never count towards the day.
export type CheckinKind = 'morning' | 'evening';
export const CHECKIN_MAX = 200;
export const CHECKIN_PROMPTS: Record<CheckinKind, string> = {
  morning: 'How are you starting today?',
  evening: 'How did today go?',
};

// Which check-in fits this hour: morning from 4:00 to noon, evening from 17:00 until 4:00. None in the afternoon.
export function checkinFor(hour: number): CheckinKind | null {
  if (hour >= 4 && hour < 12) return 'morning';
  if (hour >= 17 || hour < 4) return 'evening';
  return null;
}

// The day a check-in belongs to: an evening line written after midnight is about the day before.
export function checkinDate(now: Date = new Date()): string {
  return now.getHours() < 4 ? localDate(new Date(now.getTime() - 4 * 60 * 60 * 1000)) : localDate(now);
}
