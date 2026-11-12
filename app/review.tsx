import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { localDate } from '@/core/dates';
import type { Streak } from '@/core/streak';
import type { Week } from '@/core/weeklyReview';
import { loadWeek, type WeekCheckin } from '@/data/repos/review';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const CHOICE_LABEL: Record<string, string> = { read: 'read', breathe: 'breathed', close: 'closed the app', skip: 'skipped', back: 'left' };

// Seven days of your own numbers. Plain facts, no grades.
export default function Review() {
  const { c } = useTheme();
  const [data, setData] = useState<{ week: Week; streak: Streak; checkins: WeekCheckin[] } | null>(null);
  // Reloads on return, so an edited or deleted check-in shows straight away.
  useFocusEffect(
    useCallback(() => {
      loadWeek(localDate()).then(setData).catch(console.error);
    }, []),
  );
  if (!data) return <Screen />;
  const { week: w, streak: s, checkins } = data;
  const dayOf = (date: string) => {
    const [y, m, d] = date.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  };
  const card = { backgroundColor: c.surface, borderColor: c.border };
  const choices = Object.entries(w.urgeChoices).map(([k, n]) => `${CHOICE_LABEL[k] ?? k} ${n}`).join(', ');

  return (
    <Screen title="Your week" bottom>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        <View style={[styles.card, card]}>
          <Text style={[styles.big, { color: c.text }]}>{w.daysFinished} of 7 days finished</Text>
          <Text style={[styles.meta, { color: c.text2 }]}>
            {s.count > 0 ? `Streak: ${plural(s.count, 'day')}. ` : ''}
            {s.welcomeBack ? 'Welcome back. ' : ''}
            Freezes left this week: {s.freezesLeft}.
          </Text>
        </View>

        <View style={[styles.card, card]}>
          <Text style={[styles.big, { color: c.text }]}>{plural(w.minutesRead, 'minute')} read</Text>
        </View>

        <View style={[styles.card, card]}>
          <Text style={[styles.big, { color: c.text }]}>{plural(w.recalled, 'card')} recalled</Text>
          {w.recalled > 0 && (
            <Text style={[styles.meta, { color: c.text2 }]}>
              Got it {w.rated.got}, partly {w.rated.partly}, again {w.rated.again}.
            </Text>
          )}
        </View>

        <View style={[styles.card, card]}>
          <Text style={[styles.big, { color: c.text }]}>{plural(w.urgeTotal, 'urge press', 'urge presses')}</Text>
          {w.urgeTotal > 0 ? (
            <>
              <Text style={[styles.meta, { color: c.text2 }]}>
                You chose read, breathe or close {w.urgeActed} of {w.urgeTotal} times.
              </Text>
              <Text style={[styles.meta, { color: c.text2 }]}>You {choices}.</Text>
            </>
          ) : (
            <Text style={[styles.meta, { color: c.text2 }]}>None this week.</Text>
          )}
        </View>
        {checkins.length > 0 && (
          <View style={[styles.card, card]}>
            <Text style={[styles.big, { color: c.text }]}>Your check-ins</Text>
            {checkins.map((k) => (
              <Pressable
                key={`${k.date}-${k.kind}`}
                accessibilityRole="button"
                accessibilityHint="Opens it to edit or delete"
                onPress={() => router.push(`/checkin?kind=${k.kind}&date=${k.date}` as Href)}
                style={styles.line}
              >
                <Text style={[styles.meta, { color: c.text2 }]}>
                  {dayOf(k.date)}, {k.kind}: {k.text}
                </Text>
              </Pressable>
            ))}
            <Text style={[styles.meta, { color: c.text2 }]}>Tap one to edit or delete it.</Text>
          </View>
        )}
        <Body>Seven days, ending today.</Body>
      </ScrollView>
      <Button label="Back" variant="text" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md, paddingVertical: space.md },
  card: { borderWidth: 1, borderRadius: radius.row, padding: space.lg, gap: space.sm },
  line: { minHeight: touch.min, justifyContent: 'center' },
  big: { fontFamily: fonts.card, fontSize: type.readerBody.size, lineHeight: type.readerBody.line },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
});
