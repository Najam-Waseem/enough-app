import { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useNavigation, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useToday } from '@/hooks/useToday';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { logUrge, type UrgeChoice } from '@/data/repos/urge';
import { Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { Sun } from '@/ui/components/Sun';
import { fonts, motion, space, type } from '@/ui/tokens';

const PAUSE_S = 10;
const CIRCLE = 168;

// A 10-second pause with a breathing circle, then three choices. "Go back to my day" works from the first moment:
// in the one sec study (PNAS 2023) that one-tap way out did most of the work. Every visit writes one urge_events row.
export default function Urge() {
  const { c } = useTheme();
  const today = useToday();
  const still = useReduceMotion();
  const started = useRef(Date.now());
  const logged = useRef(false);
  const [left, setLeft] = useState(PAUSE_S);
  const breath = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const t = setInterval(() => {
      const l = Math.max(0, PAUSE_S - Math.floor((Date.now() - started.current) / 1000));
      setLeft(l);
      if (l === 0) clearInterval(t);
    }, 250);
    return () => clearInterval(t);
  }, []);

  // In over 4 seconds, out over 6, for as long as the screen is open. With reduce motion the circle stays still.
  useEffect(() => {
    if (still) return;
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: motion.breathe.inMs, easing: ease, useNativeDriver: true }),
        Animated.timing(breath, { toValue: 0, duration: motion.breathe.outMs, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [still, breath]);

  // Leaving by the back gesture still counts as a press. beforeRemove (not unmount) so dev remounts don't log.
  const nav = useNavigation();
  useEffect(() => nav.addListener('beforeRemove', () => log('back')), [nav]);

  function log(choice: UrgeChoice) {
    if (logged.current) return;
    logged.current = true;
    logUrge(choice, Math.min(PAUSE_S, (Date.now() - started.current) / 1000)).catch(console.error);
  }

  const choose = (choice: UrgeChoice, go: () => void) => () => {
    log(choice);
    go();
  };
  const oneMin = today?.plan.oneMin;
  const ready = left === 0;
  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [0.62, 1] });

  return (
    <Screen bottom>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.center}>
        <View style={[styles.ring, { backgroundColor: c.accentContainer }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {/* The sun breathes with you: it grows as you breathe in and shrinks as you breathe out. */}
          <Animated.View style={{ transform: [{ scale: still ? 0.8 : scale }] }}>
            <Sun mood="day" size={CIRCLE * 0.8} />
          </Animated.View>
        </View>
        <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
          Breathe with the sun.
        </Text>
        <Text style={[styles.body, { color: c.text2 }]}>In as it grows, out as it shrinks. The urge usually passes.</Text>
        <Text accessibilityLiveRegion="polite" style={[styles.count, { color: c.text2 }]}>
          {ready ? 'You can choose now.' : `${left} seconds`}
        </Text>
      </ScrollView>

      <View style={styles.choices}>
        <Button label="Go back to my day" onPress={choose('skip', () => router.back())} />
        {oneMin && (
          <Button
            label="Read something short"
            variant="outline"
            disabled={!ready}
            onPress={choose('read', () => router.replace(`/read/${oneMin.id}` as Href))}
          />
        )}
        <Button
          label="Breathe for a minute"
          variant="outline"
          disabled={!ready}
          onPress={choose('breathe', () => router.replace({ pathname: '/breathe', params: { min: '1' } }))}
        />
        <Button label="Close Enough" variant="text" disabled={!ready} onPress={choose('close', () => BackHandler.exitApp())} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: space.md, paddingVertical: space.lg },
  ring: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, alignItems: 'center', justifyContent: 'center', marginBottom: space.lg },
  title: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line, textAlign: 'center' },
  body: { fontFamily: fonts.sans, fontSize: type.ui.size, lineHeight: type.ui.line, textAlign: 'center', maxWidth: 320 },
  count: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line },
  choices: { gap: space.sm, paddingBottom: space.sm },
});
