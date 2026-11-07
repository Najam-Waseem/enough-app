import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useToday } from '@/hooks/useToday';
import { readById, type Read } from '@/data/repos/reads';
import { logItem } from '@/data/repos/sessions';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, space, type } from '@/ui/tokens';

// shortcut: renders "# Title" plus plain paragraphs only; swap for a markdown renderer if reads need more.
function parse(md: string) {
  const lines = md.split('\n');
  const title = lines[0]?.startsWith('# ') ? lines.shift()!.slice(2) : null;
  const paragraphs = lines.join('\n').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return { title, paragraphs };
}

export default function ReadScreen() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const today = useToday();
  const [read, setRead] = useState<Read | null | undefined>(undefined);

  useEffect(() => {
    readById(id).then(setRead).catch(() => setRead(null));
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
    await logItem(today.plan.date, 'read_done', read.id, read.duration_min);
    const step = today.steps.find((s) => s.href === `/read/${read.id}`);
    const othersDone = today.steps.every((s) => s === step || s.done);
    if (othersDone) router.replace('/done');
    else router.back();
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
        <Text style={[styles.meta, { color: c.text2 }]}>About {read.word_count} words</Text>
        {paragraphs.map((p, k) => (
          <Text key={k} style={[styles.para, { color: c.text }]}>
            {p}
          </Text>
        ))}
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
  content: { gap: space.lg, paddingBottom: space.xl },
  title: { fontFamily: fonts.serif, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  para: { fontFamily: fonts.serif, fontSize: type.readerBody.size, lineHeight: type.readerBody.line },
  end: { marginTop: space.lg },
});
