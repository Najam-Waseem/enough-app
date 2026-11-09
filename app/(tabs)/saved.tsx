import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { listEntries, type Entry } from '@/data/repos/journal';
import { listHighlights, listSavedQuotes, type SavedHighlight, type SavedQuote } from '@/data/repos/saved';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, radius, space, type } from '@/ui/tokens';

export default function Saved() {
  const { c } = useTheme();
  const [quotes, setQuotes] = useState<SavedQuote[]>([]);
  const [highlights, setHighlights] = useState<SavedHighlight[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([listSavedQuotes(), listHighlights(), listEntries()])
        .then(([q, h, e]) => {
          setQuotes(q);
          setHighlights(h);
          setEntries(e);
        })
        .catch(console.error);
    }, []),
  );

  const empty = quotes.length + highlights.length + entries.length === 0;
  const card = { backgroundColor: c.surface, borderColor: c.border };

  return (
    <Screen title="Saved">
      <Button label="Write in your journal" variant="outline" onPress={() => router.push('/journal')} />
      <Button label="Your week" variant="outline" onPress={() => router.push('/review' as Href)} />
      <ScrollView contentContainerStyle={styles.list}>
        {empty && <Body>Nothing saved yet.</Body>}

        {quotes.length > 0 && <Text style={[styles.head, { color: c.text2 }]}>Quotes</Text>}
        {quotes.map((q) => (
          <View key={q.id} style={[styles.card, card]}>
            <Text style={[styles.text, { color: c.text }]}>{q.text}</Text>
            <Text style={[styles.meta, { color: c.text2 }]}>
              {q.author}
              {q.work_id ? `, ${q.work_id}` : ''}
            </Text>
          </View>
        ))}

        {highlights.length > 0 && <Text style={[styles.head, { color: c.text2 }]}>Highlights</Text>}
        {highlights.map((h) => (
          <View key={h.id} style={[styles.card, card]}>
            <Text style={[styles.text, { color: c.text }]}>{h.text}</Text>
            <Text style={[styles.meta, { color: c.text2 }]}>{h.body_md.match(/^# (.+)$/m)?.[1] ?? 'Read'}</Text>
          </View>
        ))}

        {entries.length > 0 && <Text style={[styles.head, { color: c.text2 }]}>Journal</Text>}
        {entries.map((e) => (
          <View key={e.id} style={[styles.card, card]}>
            <Text style={[styles.text, { color: c.text }]}>{e.body}</Text>
            <Text style={[styles.meta, { color: c.text2 }]}>{new Date(e.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</Text>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm, paddingBottom: space.xl },
  head: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line, marginTop: space.md },
  card: { borderWidth: 1, borderRadius: radius.row, padding: space.lg, gap: space.sm },
  text: { fontFamily: fonts.serif, fontSize: type.readerBody.size, lineHeight: type.readerBody.line },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
});
