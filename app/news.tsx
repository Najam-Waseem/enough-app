import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { afterStep, useToday } from '@/hooks/useToday';
import type { StoredItem } from '@/core/news';
import { editionFor } from '@/data/repos/news';
import { logItem } from '@/data/repos/sessions';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

const when = (i: StoredItem) =>
  new Date(i.publishedAt ?? i.fetchedAt).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

// The day's news: up to five items, then a finish line. No refresh, no more.
export default function News() {
  const { c } = useTheme();
  const today = useToday();
  const [items, setItems] = useState<StoredItem[] | null>(null);

  useEffect(() => {
    if (today) editionFor(today.plan.date).then(setItems).catch(() => setItems([]));
  }, [today?.plan.date]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!today || items === null) return <Screen />;
  const finish = async () => {
    await logItem(today.plan.date, 'news_done', 'news');
    afterStep(today, 'news');
  };

  return (
    <Screen title="News" bottom>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {items.length === 0 && <Body>There's no news to show yet. You're offline, or the feeds haven't been fetched today.</Body>}
        {items.map((i) => (
          <Pressable
            key={i.id}
            accessibilityRole="link"
            accessibilityLabel={`${i.title}. ${i.source}, ${when(i)}. Opens in your browser.`}
            onPress={() => void Linking.openURL(i.link).catch(console.error)}
            style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}
          >
            <Text style={[styles.meta, { color: c.text2 }]}>
              {i.source}, {when(i)}
            </Text>
            <Text style={[styles.title, { color: c.text }]}>{i.title}</Text>
            {i.snippet && <Text style={[styles.snippet, { color: c.text2 }]}>{i.snippet}</Text>}
          </Pressable>
        ))}
        {items.length > 0 && <Text style={[styles.end, { color: c.text }]}>That's the news for today.</Text>}
      </ScrollView>
      <Button label="Done" onPress={() => void finish().catch(console.error)} />
      <Button label="Back" variant="text" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm, paddingBottom: space.lg },
  card: { borderWidth: 1, borderRadius: radius.row, padding: space.lg, gap: space.sm, minHeight: touch.min },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  title: { fontFamily: fonts.card, fontSize: type.readerBody.size, lineHeight: type.readerBody.line },
  snippet: { fontFamily: fonts.sans, fontSize: type.ui.size, lineHeight: type.ui.line },
  end: { fontFamily: fonts.display, fontSize: type.readerBody.size, lineHeight: type.readerBody.line, marginTop: space.lg, textAlign: 'center' },
});
