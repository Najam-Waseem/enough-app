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
import { Row, type IconName } from '@/ui/components/Row';
import type { Step } from '@/hooks/useToday';
import { fields, fonts, radius, space, type, type FieldName } from '@/ui/tokens';

// The sky card's colour: the time of day, and night once the set is done.
function fieldFor(hour: number, allDone: boolean): FieldName {
  if (allDone) return 'night';
  if (hour >= 4 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'day';
  return 'evening';
}

const ICONS: Record<Step['key'], IconName> = {
  deck: 'albums-outline',
  oneMin: 'reader-outline',
  fiveMin: 'book-outline',
  recall: 'repeat-outline',
  news: 'newspaper-outline',
  watch: 'play-outline',
};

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
  const sky = fields[fieldFor(new Date().getHours(), allDone)];
  // A long quote steps down a size so the card stays a card.
  const long = (hero?.text.length ?? 0) > 140;

  return (
    <Screen>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scroll}>
      <View style={[styles.sky, { backgroundColor: sky.bg }]}>
        <Text style={[styles.date, { color: sky.ink2 }]}>{dateLabel}</Text>
        {hero && (
          <View accessible accessibilityLabel={`Quote by ${hero.author}: ${hero.text}`} style={styles.hero}>
            <Text style={[long ? styles.quoteLong : styles.quote, { color: sky.ink }]}>{hero.text}</Text>
            <Text style={[styles.meta, { color: sky.ink2 }]}>
              {hero.author}
              {hero.work_id ? `, ${hero.work_id}` : ''}
            </Text>
          </View>
        )}
        {steps.length > 0 && (
          <View style={styles.progress}>
            <ProgressRing done={doneCount} total={steps.length} stroke={sky.ring} track={sky.track} />
            <View style={styles.flex}>
              <Text style={[styles.progressTitle, { color: sky.ink }]}>
                {doneCount} of {steps.length} done
              </Text>
              <Text style={[styles.meta, { color: sky.ink2 }]}>
                {allDone ? 'You have finished today.' : `${steps.length - doneCount} left today`}
              </Text>
            </View>
          </View>
        )}
      </View>

      {steps.length === 0 ? (
        <Body>Nothing is planned for today. That's enough for today.</Body>
      ) : (
        <>

          <Button
            label={allDone ? 'Finish today' : doneCount === 0 ? 'Start today' : 'Continue today'}
            onPress={() => router.push((allDone ? '/done' : next!.href) as Href)}
          />

          <View style={styles.rows}>
            {steps.map((s) => (
              <Row
                key={s.key}
                icon={ICONS[s.key]}
                done={s.done}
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
  sky: { borderRadius: radius.quoteCard, padding: space.xl, gap: space.lg },
  date: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line },
  hero: { gap: space.sm },
  quote: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  quoteLong: { fontFamily: fonts.display, fontSize: type.quoteLong.size, lineHeight: type.quoteLong.line },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  progress: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  progressTitle: { fontFamily: fonts.display, fontSize: type.stat.size, lineHeight: type.stat.line },
  rows: { gap: space.sm, marginTop: space.sm },
  flex: { flex: 1 },
  scroll: { gap: space.md, paddingBottom: space.lg },
  urge: { marginBottom: space.lg },
});
