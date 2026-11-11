import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { afterStep, useToday } from '@/hooks/useToday';
import { readById, type Read } from '@/data/repos/reads';
import { logItem } from '@/data/repos/sessions';
import { highlightAnchors, toggleHighlight } from '@/data/repos/saved';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { usePrefs } from '@/store/prefs';
import { minutesFor } from '@/core/readingSpeed';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

// shortcut: renders "# Title" plus plain paragraphs only; swap for a markdown renderer if reads need more.
function parse(md: string) {
  const lines = md.split('\n');
  const title = lines[0]?.startsWith('# ') ? lines.shift()!.slice(2) : null;
  const paragraphs = lines.join('\n').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return { title, paragraphs };
}

export default function ReadScreen() {
  const { c } = useTheme();
  const wpm = usePrefs((s) => s.prefs.wpm);
  const { id } = useLocalSearchParams<{ id: string }>();
  const today = useToday();
  const [read, setRead] = useState<Read | null | undefined>(undefined);
  const [marked, setMarked] = useState<string[]>([]);
  const size = usePrefs((s) => s.prefs.readerSize);
  const font = fonts[usePrefs((s) => s.prefs.readerFont)];

  useEffect(() => {
    readById(id).then(setRead).catch(() => setRead(null));
    highlightAnchors(id).then(setMarked).catch(console.error);
  }, [id]);

  if (read === undefined || !today) return <Screen />;
  if (read === null)
    return (
      <Screen title="Read">
        <Body>This read isn't available.</Body>
      </Screen>
    );

  const { title, paragraphs } = parse(read.body_md);
  const finish = async () => {
    await logItem(today.plan.date, 'read_done', read.id, minutesFor(read.word_count, wpm));
    afterStep(today, read.duration_min === 1 ? 'oneMin' : 'fiveMin');
  };
  const toggle = async (k: number) => {
    const anchor = `p${k}`;
    const on = await toggleHighlight(read.id, anchor, paragraphs[k], today.plan.date);
    setMarked(on ? [...marked, anchor] : marked.filter((a) => a !== anchor));
  };

  return (
    <Screen bottom>
      <View style={styles.top}>
        <Button label="Back" variant="text" onPress={() => router.back()} />
        <Text style={[styles.kind, { color: c.text2 }]}>{read.duration_min === 1 ? 'One-minute read' : 'Five-minute read'}</Text>
        <View style={styles.spacer} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {title && (
          <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
            {title}
          </Text>
        )}
        {read.source_title && (
          <Text style={[styles.meta, { color: c.text2 }]}>
            {read.source_author}, {read.source_title}
            {read.source_translator ? `, translated by ${read.source_translator}` : ''}
            {read.locator ? `. ${read.locator}` : ''}
          </Text>
        )}
        <Text style={[styles.meta, { color: c.text2 }]}>About {read.word_count} words. Tap a paragraph to highlight it.</Text>
        {paragraphs.map((p, k) => {
          const on = marked.includes(`p${k}`);
          return (
            <Pressable
              key={k}
              accessibilityRole="button"
              accessibilityLabel={`${on ? 'Remove highlight from' : 'Highlight'} paragraph ${k + 1}`}
              accessibilityState={{ selected: on }}
              onPress={() => toggle(k).catch(console.error)}
              style={[styles.para, on && { backgroundColor: c.accentContainer }]}
            >
              <Text style={[styles.body, { color: c.text, fontFamily: font, fontSize: size, lineHeight: Math.round(size * 1.6) }]}>{p}</Text>
            </Pressable>
          );
        })}
        <View style={styles.end}>
          <Button label="Finish" onPress={finish} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  spacer: { width: 48 },
  kind: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line },
  content: { gap: space.sm, paddingBottom: space.xl },
  title: { fontFamily: fonts.serif, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line, marginBottom: space.sm },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line, marginBottom: space.md },
  para: { borderRadius: radius.row, padding: space.sm, marginHorizontal: -space.sm, minHeight: touch.min, justifyContent: 'center' },
  body: { fontFamily: fonts.serif, fontSize: type.readerBody.size, lineHeight: type.readerBody.line },
  end: { marginTop: space.lg },
});
