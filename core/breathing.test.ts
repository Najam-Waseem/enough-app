import { PATTERNS, phaseAt } from './breathing';

describe('breathing phases', () => {
  const calm = PATTERNS.calm.phases; // 4 s in, 6 s out
  const box = PATTERNS.box.phases;

  it('starts breathing in', () => {
    expect(phaseAt(calm, 0)).toEqual({ index: 0, phase: calm[0], progress: 0 });
  });

  it('switches to out at 4 s and is halfway through out at 7 s', () => {
    expect(phaseAt(calm, 4000).phase.kind).toBe('out');
    expect(phaseAt(calm, 7000).progress).toBeCloseTo(0.5);
  });

  it('loops every cycle', () => {
    expect(phaseAt(calm, 10000)).toEqual(phaseAt(calm, 0));
    expect(phaseAt(box, 16000 * 3 + 9000)).toEqual(phaseAt(box, 9000));
  });

  it('walks every box phase in order', () => {
    expect([0, 4000, 8000, 12000].map((t) => phaseAt(box, t).phase.kind)).toEqual(['in', 'hold', 'out', 'hold']);
  });

  it('4-7-8 holds for 7 s', () => {
    const p = PATTERNS['478'].phases;
    expect(phaseAt(p, 10999).phase.kind).toBe('hold');
    expect(phaseAt(p, 11000).phase.kind).toBe('out');
  });
});
