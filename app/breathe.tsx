import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { DURATIONS_MIN, PATTERNS, phaseAt, type PatternKey } from '@/core/breathing';
import { Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

const CUE = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out' } as const;
const SMALL = 0.55;

// Pick 1, 3 or 5 minutes and a pattern, then breathe. `?min=1` (from the urge sheet) starts at once.
export default function Breathe() {
  const { min } = useLocalSearchParams<{ min?: string }>();
  const preset = DURATIONS_MIN.find((d) => String(d) === min);
  const [minutes, setMinutes] = useState<number>(preset ?? 1);
  const [pattern, setPattern] = useState<PatternKey>('calm');
  const [running, setRunning] = useState(!!preset);

  if (running) return <Session minutes={minutes} pattern={pattern} />;
  return <Setup minutes={minutes} setMinutes={setMinutes} pattern={pattern} setPattern={setPattern} start={() => setRunning(true)} />;
}

function Setup(p: {
  minutes: number;
  setMinutes: (m: number) => void;
  pattern: PatternKey;
  setPattern: (k: PatternKey) => void;
  start: () => void;
}) {
  const { c } = useTheme();
  return (
    <Screen title="Breathe" bottom>
      <Text style={[styles.label, { color: c.text2 }]}>How long</Text>
      <View style={styles.chips}>
        {DURATIONS_MIN.map((d) => (
          <Chip key={d} label={`${d} min`} on={p.minutes === d} onPress={() => p.setMinutes(d)} />
        ))}
      </View>
      <Text style={[styles.label, { color: c.text2 }]}>Pattern</Text>
      <View style={styles.chips}>
        {(Object.keys(PATTERNS) as PatternKey[]).map((k) => (
          <Chip key={k} label={PATTERNS[k].label} on={p.pattern === k} onPress={() => p.setPattern(k)} />
        ))}
      </View>
      <View style={styles.flex} />
      <Button label="Start" onPress={p.start} />
    </Screen>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: on }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.chip, { borderColor: on ? c.accent : c.border, backgroundColor: on ? c.accentContainer : c.surface }]}
    >
      <Text style={[styles.chipText, { color: on ? c.accent : c.text }]}>{label}</Text>
    </Pressable>
  );
}

function Session({ minutes, pattern }: { minutes: number; pattern: PatternKey }) {
  const { c } = useTheme();
  const reduce = useReduceMotion();
  const phases = PATTERNS[pattern].phases;
  const totalMs = minutes * 60_000;
  const started = useRef(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const scale = useRef(new Animated.Value(SMALL)).current;

  useEffect(() => {
    const t = setInterval(() => setElapsed(Math.min(Date.now() - started.current, totalMs)), 250);
    return () => clearInterval(t);
  }, [totalMs]);

  const finished = elapsed >= totalMs;
  const { index, phase } = phaseAt(phases, elapsed);

  // One timing per phase: grow on in, shrink on out, stay on hold. No animation with reduce motion.
  useEffect(() => {
    if (reduce || finished || phase.kind === 'hold') return;
    const remaining = phase.ms * (1 - phaseAt(phases, Date.now() - started.current).progress);
    Animated.timing(scale, {
      toValue: phase.kind === 'in' ? 1 : SMALL,
      duration: remaining,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    }).start();
    // Every pattern has 2+ phases, so `index` changes at each phase boundary: re-run then, not every tick.
  }, [index, reduce, finished]);

  const leftS = Math.ceil((totalMs - elapsed) / 1000);
  const leftLabel = `${Math.floor(leftS / 60)}:${String(leftS % 60).padStart(2, '0')}`;

  return (
    <Screen bottom>
      <View style={styles.center}>
        {finished ? (
          <Text accessibilityRole="header" style={[styles.cue, { color: c.text }]}>
            That's your breathing for now.
          </Text>
        ) : (
          <>
            {!reduce && (
              <Animated.View
                importantForAccessibility="no"
                style={[styles.circle, { backgroundColor: c.accentContainer, borderColor: c.accent, transform: [{ scale }] }]}
              />
            )}
            <Text accessibilityLiveRegion="polite" style={[styles.cue, { color: c.text }]}>
              {CUE[phase.kind]}
            </Text>
            <Text style={[styles.label, { color: c.text2 }]} accessibilityLabel={`${leftS} seconds left`}>
              {leftLabel}
            </Text>
          </>
        )}
      </View>
      <Button label={finished ? 'Done' : 'Stop'} variant={finished ? 'primary' : 'text'} onPress={() => router.back()} />
    </Screen>
  );
}

const CIRCLE = 240;
const styles = StyleSheet.create({
  flex: { flex: 1 },
  label: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.lg },
  chip: { minHeight: touch.min, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: space.lg, justifyContent: 'center' },
  chipText: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl },
  circle: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, borderWidth: 2 },
  cue: { fontFamily: fonts.serif, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line, textAlign: 'center' },
});
