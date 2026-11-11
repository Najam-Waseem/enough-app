// Coming back to the app: after a real break, or on a new day, it starts again on Today instead of where you left it.
export const RESTART_AFTER_MS = 10 * 60 * 1000;

// leftAt and leftDate: when the app went to the background and the local date then.
export function shouldRestart(leftAt: number, leftDate: string, now: number, today: string): boolean {
  return today !== leftDate || now - leftAt >= RESTART_AFTER_MS;
}
