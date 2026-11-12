import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { afterStep, useToday } from '@/hooks/useToday';
import { logItem } from '@/data/repos/sessions';
import { saveQuote, savedQuoteIds } from '@/data/repos/saved';
import { Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, radius, space, type } from '@/ui/tokens';

// A finite deck: N cards, then Finish. There is no card N+1.
export default function Deck() {
  const { c } = useTheme();
  const today = useToday();
  const [i, setI] = useState(0);
  const [saved, setSaved] = useState<string[]>([]);
  const quotes = today?.plan.quotes ?? [];
  const q = quotes[i];

  useEffect(() => {
    if (today && q) logItem(today.plan.date, 'quote_shown', q.id).catch(console.error);
  }, [today, q]);

  useEffect(() => {
    savedQuoteIds().then(setSaved).catch(console.error);
  }, []);

  if (!today || !q) return <Screen />;
  const last = i === quotes.length - 1;

  const finish = async () => {
    await logItem(today.plan.date, 'deck_done', 'deck');
    afterStep(today, 'deck');
  };

  return (
    <Screen bottom>
      <View style={styles.top}>
        <Button label="Close" variant="text" onPress={() => router.back()} />
        <Text style={[styles.count, { color: c.text }]} accessibilityLabel={`Card ${i + 1} of ${quotes.length}`}>
          {i + 1} of {quotes.length}
        </Text>
        <View style={styles.spacer} />
      </View>
      <View style={[styles.bar, { backgroundColor: c.track }]}>
        <View style={[styles.bar, { backgroundColor: c.accent, width: `${((i + 1) / quotes.length) * 100}%` }]} />
      </View>

      <View
        accessible
        accessibilityLabel={`Quote by ${q.author}: ${q.text}`}
        style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}
      >
        <ScrollView contentContainerStyle={styles.cardBody}>
          <View style={styles.cardTop}>
            <Text style={[styles.kicker, { color: c.text2 }]}>{(q.work_id ?? '').toUpperCase()}</Text>
            {q.status === 'unchecked' && (
              <Text style={[styles.pill, { color: c.text2, borderColor: c.outline }]}>Unverified</Text>
            )}
          </View>
          <Text style={[styles.quote, { color: c.text }]}>{q.text}</Text>
          <Text style={[styles.author, { color: c.text }]}>{q.author}</Text>
        </ScrollView>
      </View>

      <View style={styles.actions}>
        <Button
          label={saved.includes(q.id) ? 'Saved' : 'Save'}
          variant="outline"
          flex
          disabled={saved.includes(q.id)}
          onPress={() => {
            setSaved([...saved, q.id]);
            saveQuote(q.id, today.plan.date).catch(console.error);
          }}
        />
        <Button label={last ? 'Finish' : 'Next'} flex onPress={last ? finish : () => setI(i + 1)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: space.md },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  spacer: { width: 48 },
  count: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line },
  bar: { height: 4, borderRadius: 2 },
  card: {
    flex: 1,
    marginVertical: space.xl,
    borderWidth: 1,
    borderRadius: radius.quoteCard,
    overflow: 'hidden',
  },
  // A long quote at a large text size scrolls inside the card instead of spilling out of it.
  cardBody: { flexGrow: 1, justifyContent: 'space-between', gap: space.lg, paddingVertical: space.xxl, paddingHorizontal: space.xl },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm },
  kicker: { fontFamily: fonts.sansStrong, fontSize: type.caption.size, lineHeight: type.caption.line, letterSpacing: 1 },
  pill: {
    fontFamily: fonts.sans,
    fontSize: type.caption.size,
    lineHeight: type.caption.line,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
  },
  quote: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  author: { fontFamily: fonts.sansStrong, fontSize: type.ui.size, lineHeight: type.ui.line },
});
