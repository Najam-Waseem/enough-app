import { useEffect, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { DEFAULT_SETTINGS } from '@/core/sessionPlanner';
import { DECK_SIZES, READER_SIZES, REMINDER_TIMES, THEMES, reminderLabel } from '@/core/settings';
import { loadSettings, saveSetting } from '@/data/repos/settings';
import { changePref } from '@/services/prefs';
import { usePrefs } from '@/store/prefs';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { fonts, space, type } from '@/ui/tokens';

const STEPS = 3;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Three short screens: what this is, how much and when, how it looks. Everything can be changed later in Settings.
export default function Onboarding() {
  const { c } = useTheme();
  const prefs = usePrefs((s) => s.prefs);
  const [step, setStep] = useState(0);
  const [deckSize, setDeckSize] = useState<number>(DEFAULT_SETTINGS.deckSize);
  const [note, setNote] = useState('');

  useEffect(() => {
    loadSettings().then((s) => setDeckSize(s.deckSize)).catch(console.error);
  }, []);

  // Back steps back through the screens; on the first screen it leaves the app as usual.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step === 0) return false;
      setStep(step - 1);
      return true;
    });
    return () => sub.remove();
  }, [step]);

  const pickReminder = async (minutes: number) => {
    const result = await changePref('reminder', minutes);
    setNote(result === 'denied' ? "Notifications are off for Enough. You can turn them on in your phone's settings." : '');
  };
  const finish = async () => {
    await changePref('onboarded', true);
    router.replace('/today');
  };

  return (
    <Screen bottom>
      <Text style={[styles.count, { color: c.text2 }]}>
        {step + 1} of {STEPS}
      </Text>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {step === 0 && (
          <>
            <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
              A short session, then you are done.
            </Text>
            <Body>Enough replaces scrolling with a small daily set: a few quotes, a short read and a recall card.</Body>
            <Body>When the set is finished, the day ends. There is nothing more to scroll.</Body>
          </>
        )}

        {step === 1 && (
          <>
            <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
              How much each day?
            </Text>
            <Text style={[styles.head, { color: c.text2 }]}>Quotes a day</Text>
            <View style={styles.chips}>
              {DECK_SIZES.map((n) => (
                <Chip
                  key={n}
                  label={String(n)}
                  on={deckSize === n}
                  onPress={() => {
                    setDeckSize(n);
                    saveSetting('deckSize', n).catch(console.error);
                  }}
                />
              ))}
            </View>
            <Text style={[styles.head, { color: c.text2 }]}>Daily reminder</Text>
            <View style={styles.chips}>
              {REMINDER_TIMES.map((m) => (
                <Chip key={m} label={reminderLabel(m)} on={prefs.reminder === m} onPress={() => pickReminder(m).catch(console.error)} />
              ))}
            </View>
            <Body>One reminder a day at the time you pick, or none.</Body>
            {note !== '' && <Body>{note}</Body>}
          </>
        )}

        {step === 2 && (
          <>
            <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
              How should it look?
            </Text>
            <Text style={[styles.head, { color: c.text2 }]}>Theme</Text>
            <View style={styles.chips}>
              {THEMES.map((t) => (
                <Chip key={t} label={cap(t)} on={prefs.theme === t} onPress={() => void changePref('theme', t)} />
              ))}
            </View>
            <Text style={[styles.head, { color: c.text2 }]}>Reading text size</Text>
            <View style={styles.chips}>
              {READER_SIZES.map((r) => (
                <Chip key={r.size} label={r.label} on={prefs.readerSize === r.size} onPress={() => void changePref('readerSize', r.size)} />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <View style={styles.actions}>
        {step > 0 && <Button label="Back" variant="text" onPress={() => setStep(step - 1)} />}
        <Button label={step === STEPS - 1 ? 'Start' : 'Next'} onPress={step === STEPS - 1 ? () => void finish() : () => setStep(step + 1)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  count: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  content: { gap: space.md, paddingVertical: space.lg },
  title: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line, marginBottom: space.sm },
  head: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line, marginTop: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  actions: { gap: space.xs },
});
