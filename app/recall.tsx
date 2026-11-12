import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { afterStep, useToday } from '@/hooks/useToday';
import type { Rating } from '@/core/recallLadder';
import { logItem } from '@/data/repos/sessions';
import { cardViews, rateCard, type CardView } from '@/data/repos/srs';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

// Write what you remember, reveal the answer, rate yourself. Feedback comes after the attempt.
export default function Recall() {
  const { c } = useTheme();
  const today = useToday();
  const [cards, setCards] = useState<CardView[] | null>(null);
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [revealed, setRevealed] = useState(false);

  const planned = today?.plan.recall;
  // Load once: rating moves due dates, which would otherwise shrink the list under you.
  useEffect(() => {
    if (planned && cards === null) cardViews(planned.map((p) => p.id)).then(setCards).catch(console.error);
  }, [planned, cards]);

  if (!today || cards === null) return <Screen />;
  if (cards.length === 0)
    return (
      <Screen title="Recall">
        <Body>Nothing is due.</Body>
        <Button label="Back" onPress={() => router.back()} />
      </Screen>
    );

  const card = cards[i];
  const rate = async (rating: Rating) => {
    await rateCard(card, rating, today.plan.date, text.trim());
    if (i === cards.length - 1) {
      await logItem(today.plan.date, 'recall_done', 'recall');
      afterStep(today, 'recall');
    } else {
      setI(i + 1);
      setText('');
      setRevealed(false);
    }
  };

  return (
    <Screen bottom>
      <View style={styles.top}>
        <Button label="Close" variant="text" onPress={() => router.back()} />
        <Text style={[styles.count, { color: c.text }]} accessibilityLabel={`Card ${i + 1} of ${cards.length}`}>
          {i + 1} of {cards.length}
        </Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.label, { color: c.text2 }]}>What do you remember?</Text>
        <Text accessibilityRole="header" style={[styles.cue, { color: c.text }]}>
          {card.cue}
        </Text>
        <TextInput
          accessibilityLabel="Write what you remember"
          placeholder="Write what you remember"
          placeholderTextColor={c.text2}
          multiline
          editable={!revealed}
          value={text}
          onChangeText={setText}
          style={[styles.input, { color: c.text, backgroundColor: c.surface, borderColor: c.border }]}
        />
        {revealed && (
          <View style={[styles.answer, { backgroundColor: c.surface, borderColor: c.border }]}>
            <Text style={[styles.label, { color: c.text2 }]}>The answer</Text>
            <Text style={[styles.answerText, { color: c.text }]}>{card.answer}</Text>
          </View>
        )}
      </ScrollView>

      {revealed ? (
        <View style={styles.rates}>
          <Button label="Got it" flex onPress={() => rate('got').catch(console.error)} />
          <Button label="Partly" variant="outline" flex onPress={() => rate('partly').catch(console.error)} />
          <Button label="Again" variant="outline" flex onPress={() => rate('again').catch(console.error)} />
        </View>
      ) : (
        <Button label="Show answer" onPress={() => setRevealed(true)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  spacer: { width: 48 },
  count: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line },
  content: { gap: space.lg, paddingVertical: space.lg },
  label: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  cue: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  input: {
    minHeight: touch.mainButton * 2,
    borderWidth: 1,
    borderRadius: radius.row,
    padding: space.lg,
    textAlignVertical: 'top',
    fontFamily: fonts.sans,
    fontSize: type.ui.size,
    lineHeight: type.ui.line,
  },
  answer: { borderWidth: 1, borderRadius: radius.row, padding: space.lg, gap: space.sm },
  answerText: { fontFamily: fonts.card, fontSize: type.readerBody.size, lineHeight: type.readerBody.line },
  rates: { flexDirection: 'row', gap: space.sm },
});
