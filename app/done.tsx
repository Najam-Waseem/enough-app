import { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';
import { useToday } from '@/hooks/useToday';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { keptOn } from '@/data/repos/saved';
import { minutesOn } from '@/data/repos/sessions';
import { Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { brand, fields, fonts, motion, space, type } from '@/ui/tokens';

// The day ends here on purpose, under the night sky, on its best moment: the line you kept today (peak-end rule),
// then one way out. No confetti and no streak. The night fades in once, slowly; with reduce motion it is simply there.
export default function Done() {
  const today = useToday();
  const still = useReduceMotion();
  const night = fields.light.night; // the same in both schemes
  const [kept, setKept] = useState<{ text: string; source: string } | null>(null);
  const [minutes, setMinutes] = useState(0);
  const fade = useRef(new Animated.Value(still ? 1 : 0)).current;
  const date = today?.plan.date;

  useEffect(() => {
    if (!date) return;
    keptOn(date).then(setKept).catch(console.error);
    minutesOn(date).then(setMinutes).catch(console.error);
  }, [date]);
  useEffect(() => {
    if (still) return fade.setValue(1);
    Animated.timing(fade, { toValue: 1, duration: motion.dayEndMs, easing: Easing.out(Easing.exp), useNativeDriver: true }).start();
  }, [still, fade]);

  // Nothing saved today: the day's own line stands in.
  const hero = today?.plan.quotes.find((q) => q.text.length <= 160) ?? today?.plan.quotes[0];
  const line =
    kept ?? (hero ? { text: hero.text, source: `${hero.author}${hero.work_id ? `, ${hero.work_id}` : ''}${hero.status === 'unchecked' ? '. Unverified' : ''}` } : null);
  const summary = today
    ? `${today.doneCount} of ${today.steps.length} done${minutes > 0 ? `, ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} read` : ''}`
    : ' ';

  return (
    <Screen bottom bg={night.bg} ink={night.ink}>
      {/* Mounted after the app's own status bar, so it wins while Done is open: light icons on the night sky. */}
      <StatusBar style="light" />
      <Animated.View style={[styles.center, { opacity: fade }]}>
        <Svg width={72} height={72} viewBox="0 0 64 64" style={styles.mark} accessibilityElementsHidden importantForAccessibility="no">
          <Path d="M8 29a24 24 0 0 1 48 0z" fill={brand.sun} />
          <Path d="M8 35h48a24 24 0 0 1-48 0z" fill={brand.sunset} />
        </Svg>
        <Text accessibilityRole="header" style={[styles.title, { color: night.ink }]}>
          That's enough for today.
        </Text>
        {line && (
          <View style={[styles.keep, { borderColor: night.track }]}>
            <Text style={[styles.label, { color: night.ink2 }]}>{kept ? 'The line you kept today' : "Today's line"}</Text>
            <Text style={[styles.line, { color: night.ink }]}>{`“${line.text}”`}</Text>
            <Text style={[styles.label, { color: night.ink2 }]}>{line.source}</Text>
          </View>
        )}
        <Text style={[styles.summary, { color: night.ink2 }]}>{summary}</Text>
      </Animated.View>
      <Button label="Close the app" colors={{ fill: brand.sun, label: brand.sunInk }} onPress={() => BackHandler.exitApp()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', gap: space.lg },
  mark: { alignSelf: 'center' },
  title: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line, textAlign: 'center' },
  keep: { borderTopWidth: 1, paddingTop: space.lg, gap: space.sm },
  label: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  line: { fontFamily: fonts.serif, fontSize: type.readerBody.size, lineHeight: type.readerBody.line },
  summary: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line, textAlign: 'center' },
});
