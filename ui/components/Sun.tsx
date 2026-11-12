import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Circle, Defs, G, Line, Path, RadialGradient, Stop } from 'react-native-svg';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { brand } from '@/ui/tokens';

export type SunMood = 'morning' | 'day' | 'evening' | 'night';

// The sun, the app's one character. Its face follows the time of day: waking in the morning, bright in the afternoon,
// sleepy in the evening, asleep at night once the day is done. It never reacts to what you did: no praise, no nagging.
// Shaded as a sphere for depth; it bobs and blinks gently, and holds still when the phone asks for less motion.
export function Sun({ mood, size = 56 }: { mood: SunMood; size?: number }) {
  const still = useReduceMotion();
  const bob = useRef(new Animated.Value(0)).current;
  const [blink, setBlink] = useState(false);
  const asleep = mood === 'night';

  useEffect(() => {
    if (still) return;
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 2200, easing: ease, useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 2200, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [still, bob]);

  // A blink every few seconds while awake.
  useEffect(() => {
    if (still || asleep) return;
    const t = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 4200);
    return () => clearInterval(t);
  }, [still, asleep]);

  const lift = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.05] });
  const ink = brand.sunInk;
  const rays = mood === 'morning' || mood === 'day';
  const id = `sun-${mood}`;

  return (
    <Animated.View
      style={{ width: size, height: size, transform: [{ translateY: still ? 0 : lift }] }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={id} cx="38%" cy="32%" r="70%">
            <Stop offset="0" stopColor={brand.sunLight} />
            <Stop offset="0.55" stopColor={brand.sun} />
            <Stop offset="1" stopColor={brand.sunset} />
          </RadialGradient>
        </Defs>
        {rays && (
          <G stroke={brand.sun} strokeWidth={5} strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
              const r = (a * Math.PI) / 180;
              return <Line key={a} x1={50 + Math.cos(r) * 41} y1={50 + Math.sin(r) * 41} x2={50 + Math.cos(r) * (mood === 'day' ? 48 : 46)} y2={50 + Math.sin(r) * (mood === 'day' ? 48 : 46)} />;
            })}
          </G>
        )}
        <Circle cx={50} cy={50} r={33} fill={`url(#${id})`} />
        <Circle cx={36} cy={57} r={4.5} fill={brand.cheek} opacity={0.7} />
        <Circle cx={64} cy={57} r={4.5} fill={brand.cheek} opacity={0.7} />
        <G stroke={ink} strokeWidth={3.2} strokeLinecap="round" fill="none">
          {asleep || blink ? (
            <>
              <Path d="M36 47 q4 4 8 0" />
              <Path d="M56 47 q4 4 8 0" />
            </>
          ) : mood === 'evening' ? (
            <>
              <Path d="M36 47 h8" />
              <Path d="M56 47 h8" />
            </>
          ) : null}
          <Path d={asleep ? 'M45 60 q5 2 10 0' : 'M43 59 q7 6 14 0'} />
        </G>
        {!asleep && !blink && mood !== 'evening' && (
          <G fill={ink}>
            <Circle cx={40} cy={47} r={3.4} />
            <Circle cx={60} cy={47} r={3.4} />
          </G>
        )}
        {mood === 'evening' && !blink && (
          <G fill={ink}>
            <Path d="M37 47.5 a3 3 0 0 0 6 0 z" />
            <Path d="M57 47.5 a3 3 0 0 0 6 0 z" />
          </G>
        )}
      </Svg>
    </Animated.View>
  );
}
