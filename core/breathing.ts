import { motion } from '../ui/tokens';

export type PhaseKind = 'in' | 'hold' | 'out';
export type Phase = { kind: PhaseKind; ms: number };

// R6: calm (token timing), box and 4-7-8.
export const PATTERNS = {
  calm: { label: 'Calm, 4 in and 6 out', phases: [{ kind: 'in', ms: motion.breathe.inMs }, { kind: 'out', ms: motion.breathe.outMs }] },
  box: { label: 'Box, 4 4 4 4', phases: [{ kind: 'in', ms: 4000 }, { kind: 'hold', ms: 4000 }, { kind: 'out', ms: 4000 }, { kind: 'hold', ms: 4000 }] },
  '478': { label: '4-7-8', phases: [{ kind: 'in', ms: 4000 }, { kind: 'hold', ms: 7000 }, { kind: 'out', ms: 8000 }] },
} satisfies Record<string, { label: string; phases: Phase[] }>;
export type PatternKey = keyof typeof PATTERNS;

export const DURATIONS_MIN = [1, 3, 5] as const;

// Which phase is running `elapsedMs` into the session, and how far through it (0..1).
export function phaseAt(phases: Phase[], elapsedMs: number): { index: number; phase: Phase; progress: number } {
  const cycle = phases.reduce((s, p) => s + p.ms, 0);
  let t = ((elapsedMs % cycle) + cycle) % cycle;
  for (let index = 0; index < phases.length; index++) {
    const phase = phases[index];
    if (t < phase.ms) return { index, phase, progress: t / phase.ms };
    t -= phase.ms;
  }
  return { index: 0, phase: phases[0], progress: 0 }; // unreachable: t < cycle
}
