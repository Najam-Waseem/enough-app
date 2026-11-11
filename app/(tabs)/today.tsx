import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useToday } from '@/hooks/useToday';
import { inSwapHours } from '@/core/settings';
import { usePrefs } from '@/store/prefs';
import { useSession } from '@/store/session';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { ProgressRing } from '@/ui/components/ProgressRing';
import { Row } from '@/ui/components/Row';
import { fonts, space, type } from '@/ui/tokens';

export default function Today() {
  const { c } = useTheme();
  const today = useToday();
  const swapFrom = usePrefs((s) => s.prefs.swapFrom);

  // Late at night, open on the one-minute read instead of the whole day. Back returns here.
  useEffect(() => {
    const oneMin = today?.steps.find((s) => s.key === 'oneMin');
    const now = new Date();
    // Once per launch, and once more each time the app comes back after a break.
    if (useSession.getState().swapped || !oneMin || oneMin.done || !inSwapHours(now.getHours() * 60 + now.getMinutes(), swapFrom)) return;
    useSession.setState({ swapped: true });
    router.push(oneMin.href as Href);
  }, [today, swapFrom]);
  if (!today) return <Screen />;

  const { plan, steps, doneCount, allDone } = today;
  const next = steps.find((s) => !s.done);
  const hero = plan.quotes[0];
  const dateLabel = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <Screen>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scroll}>
      <Text style={[styles.date, { color: c.text2 }]}>{dateLabel}</Text>
      {hero && (
        <View accessible accessibilityLabel={`Quote by ${hero.author}: ${hero.text}`} style={styles.hero}>
          <Text style={[styles.quote, { color: c.text }]}>{hero.text}</Text>
          <Text style={[styles.meta, { color: c.text2 }]}>
            {hero.author}
            {hero.work_id ? `, ${hero.work_id}` : ''}
          </Text>
        </View>
      )}

      {steps.length === 0 ? (
        <Body>Nothing is planned for today. That's enough for today.</Body>
      ) : (
        <>
          <View style={styles.progress}>
            <ProgressRing done={doneCount} total={steps.length} />
            <View>
              <Text style={[styles.progressTitle, { color: c.text }]}>
                {doneCount} of {steps.length} done
              </Text>
              <Text style={[styles.meta, { color: c.text2 }]}>
                {allDone ? 'You have finished today.' : `${steps.length - doneCount} left today`}
              </Text>
            </View>
          </View>

          <Button
            label={allDone ? 'Finish today' : doneCount === 0 ? 'Start today' : 'Continue today'}
            onPress={() => router.push((allDone ? '/done' : next!.href) as Href)}
          />

          <View style={styles.rows}>
            {steps.map((s) => (
              <Row
                key={s.key}
                title={s.title}
                detail={s.done ? 'Done' : s.detail}
                onPress={s.done ? undefined : () => router.push(s.href as Href)}
              />
            ))}
          </View>
          {today.checkin && (
            <Button
              label={today.checkin === 'morning' ? 'Morning check-in' : 'Evening check-in'}
              variant="text"
              onPress={() => router.push(`/checkin?kind=${today.checkin}` as Href)}
            />
          )}
        </>
      )}
      </ScrollView>
      <View style={styles.urge}>
        <Button label="I want to scroll" variant="pill" onPress={() => router.push('/urge')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  date: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  hero: { gap: space.md, marginBottom: space.md },
  quote: { fontFamily: fonts.serif, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  progress: { flexDirection: 'row', alignItems: 'center', gap: space.lg, marginVertical: space.sm },
  progressTitle: { fontFamily: fonts.sansStrong, fontSize: type.ui.size, lineHeight: type.ui.line },
  rows: { gap: space.sm, marginTop: space.sm },
  flex: { flex: 1 },
  scroll: { gap: space.md, paddingBottom: space.lg },
  urge: { marginBottom: space.lg },
});
