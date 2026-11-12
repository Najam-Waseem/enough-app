import { useEffect, useRef, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useNavigation, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useToday } from '@/hooks/useToday';
import { logUrge, type UrgeChoice } from '@/data/repos/urge';
import { Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, space, type } from '@/ui/tokens';

const PAUSE_S = 10;

// 10-second pause, then three choices. Skip works at any time. Every visit writes one urge_events row.
export default function Urge() {
  const { c } = useTheme();
  const today = useToday();
  const started = useRef(Date.now());
  const logged = useRef(false);
  const [left, setLeft] = useState(PAUSE_S);

  useEffect(() => {
    const t = setInterval(() => {
      const l = Math.max(0, PAUSE_S - Math.floor((Date.now() - started.current) / 1000));
      setLeft(l);
      if (l === 0) clearInterval(t);
    }, 250);
    return () => clearInterval(t);
  }, []);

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

  return (
    <Screen bottom>
      <ScrollView contentContainerStyle={styles.center}>
        <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
          Take a breath first
        </Text>
        <Text style={[styles.body, { color: c.text2 }]}>
          The urge usually passes. If you still want to scroll after this, you can.
        </Text>
        <View
          accessible
          accessibilityLiveRegion="polite"
          accessibilityLabel={ready ? 'Pause finished' : `${left} seconds left`}
          style={styles.count}
        >
          <Text style={[styles.number, { color: c.accent }]}>{left}</Text>
          <Text style={[styles.body, { color: c.text2 }]}>seconds</Text>
        </View>
      </ScrollView>

      <View style={styles.choices}>
        {oneMin && (
          <Button
            label="Read for one minute"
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
        <Button label="Close the app" variant="outline" disabled={!ready} onPress={choose('close', () => BackHandler.exitApp())} />
        <Button label="Skip the pause" variant="text" onPress={choose('skip', () => router.back())} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flexGrow: 1, justifyContent: 'center', gap: space.lg },
  title: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  body: { fontFamily: fonts.sans, fontSize: type.ui.size, lineHeight: type.ui.line },
  count: { alignItems: 'center', marginTop: space.xl },
  number: { fontFamily: fonts.display, fontSize: type.quoteHero.size * 2, lineHeight: type.quoteHero.line * 2 },
  choices: { gap: space.sm },
});
