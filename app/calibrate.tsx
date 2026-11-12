import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { measureWpm } from '@/core/readingSpeed';
import { readById, type Read } from '@/data/repos/reads';
import { changePref } from '@/services/prefs';
import { usePrefs } from '@/store/prefs';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, space, type } from '@/ui/tokens';

// The passage everyone times: the one-minute read from Meditations Book II, about 170 words.
const PASSAGE_ID = 'r101';

// Read one short passage at your usual pace. The time sets how long reads and chapters say they take.
export default function Calibrate() {
  const { c } = useTheme();
  const size = usePrefs((s) => s.prefs.readerSize);
  const font = fonts[usePrefs((s) => s.prefs.readerFont)];
  const [read, setRead] = useState<Read | null | undefined>(undefined);
  const [phase, setPhase] = useState<'ready' | 'reading' | 'done'>('ready');
  const [result, setResult] = useState<number | null>(null);
  const started = useRef(0);

  useEffect(() => {
    readById(PASSAGE_ID).then(setRead).catch(() => setRead(null));
  }, []);

  if (read === undefined) return <Screen />;
  if (read === null)
    return (
      <Screen title="Reading speed" bottom>
        <Body>The passage isn't available.</Body>
        <Button label="Back" variant="outline" onPress={() => router.back()} />
      </Screen>
    );

  const paragraphs = read.body_md.replace(/^# .*\n+/, '').split(/\n\n+/);
  const finish = async () => {
    const wpm = measureWpm(read.word_count, Date.now() - started.current);
    setResult(wpm);
    setPhase('done');
    if (wpm !== null) await changePref('wpm', wpm);
  };

  return (
    <Screen title="Reading speed" bottom>
      {phase === 'ready' && <Body>Read the passage at your usual pace, as you would any evening. Tap Start, read, then tap I've finished.</Body>}
      {phase === 'reading' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.text}>
          {paragraphs.map((p, i) => (
            <Text key={i} style={[styles.para, { color: c.text, fontFamily: font, fontSize: size, lineHeight: Math.round(size * 1.6) }]}>
              {p}
            </Text>
          ))}
        </ScrollView>
      )}
      {phase === 'done' && (
        <Body>
          {result === null
            ? 'That was very quick, so it was not kept. Try again at your usual pace.'
            : `About ${result} words a minute. Reads and chapters now show times at this speed.`}
        </Body>
      )}

      {phase === 'ready' && (
        <Button
          label="Start"
          onPress={() => {
            started.current = Date.now();
            setPhase('reading');
          }}
        />
      )}
      {phase === 'reading' && <Button label="I've finished" onPress={() => void finish().catch(console.error)} />}
      {phase === 'done' && <Button label={result === null ? 'Try again' : 'Done'} onPress={() => (result === null ? setPhase('ready') : router.back())} />}
      {phase !== 'reading' && phase !== 'done' && <Button label="Back" variant="text" onPress={() => router.back()} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { gap: space.lg, paddingVertical: space.lg },
  para: { fontFamily: fonts.serif },
});
