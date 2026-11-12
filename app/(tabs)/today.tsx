import { useCallback, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, type Href } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useToday, type Step } from '@/hooks/useToday';
import { inSwapHours } from '@/core/settings';
import { usePrefs } from '@/store/prefs';
import { useSession } from '@/store/session';
import { Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { ProgressRing } from '@/ui/components/ProgressRing';
import { Row, type IconName } from '@/ui/components/Row';
import { fields, fonts, space, type, type FieldName } from '@/ui/tokens';

// The whole screen takes the colour of the time of day, and turns to night once the set is done.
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
  const today = useToday();
  const swapFrom = usePrefs((s) => s.prefs.swapFrom);

  // Late at night, open on the short read instead of the whole day. Back returns here.
  useEffect(() => {
    const oneMin = today?.steps.find((s) => s.key === 'oneMin');
    const now = new Date();
    // Once per launch, and once more each time the app comes back after a break.
    if (useSession.getState().swapped || !oneMin || oneMin.done || !inSwapHours(now.getHours() * 60 + now.getMinutes(), swapFrom)) return;
    useSession.setState({ swapped: true });
    router.push(oneMin.href as Href);
  }, [today, swapFrom]);
  // Status bar icons to suit the field while Today is in view; the other tabs go back to the theme's own.
  const bar = today ? fields[fieldFor(new Date().getHours(), today.allDone)].bar : 'auto';
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(bar);
      return () => setStatusBarStyle('auto');
    }, [bar]),
  );
  if (!today) return <Screen />;

  const { plan, steps, doneCount, allDone } = today;
  const next = steps.find((s) => !s.done);
  // The day's line: the first short quote of the deck, so the screen stays a screen. The deck still shows them all.
  const hero = plan.quotes.find((q) => q.text.length <= 160) ?? plan.quotes[0];
  const long = (hero?.text.length ?? 0) > 120;
  const unverified = hero?.status === 'unchecked';
  const dateLabel = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const sky = fields[fieldFor(new Date().getHours(), allDone)];

  return (
    <Screen bg={sky.bg}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scroll}>
        <Text style={[styles.date, { color: sky.ink2 }]}>{dateLabel}</Text>
        {hero && (
          <View accessible accessibilityLabel={`Quote by ${hero.author}: ${hero.text}${unverified ? '. Unverified' : ''}`} style={styles.hero}>
            <Text style={[long ? styles.quoteLong : styles.quote, { color: sky.ink }]}>{hero.text}</Text>
            <Text style={[styles.meta, { color: sky.ink2 }]}>
              {hero.author}
              {hero.work_id ? `, ${hero.work_id}` : ''}
              {unverified ? '. Unverified' : ''}
            </Text>
          </View>
        )}

        {steps.length === 0 ? (
          <Text style={[styles.meta, { color: sky.ink }]}>Nothing is planned for today. That's enough for today.</Text>
        ) : (
          <>
            <View style={styles.progress}>
              <ProgressRing done={doneCount} total={steps.length} stroke={sky.ring} track={sky.track} />
              <View style={styles.flex}>
                <Text style={[styles.stat, { color: sky.ink }]}>
                  {doneCount} of {steps.length} done
                </Text>
                <Text style={[styles.meta, { color: sky.ink2 }]}>
                  {allDone ? 'You have finished today.' : `${steps.length - doneCount} left today`}
                </Text>
              </View>
            </View>

            <Button
              label={allDone ? 'Finish today' : doneCount === 0 ? 'Start today' : 'Continue today'}
              ink={{ fill: sky.ink, fg: sky.bg }}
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
                ink={{ fg: sky.ink }}
                onPress={() => router.push(`/checkin?kind=${today.checkin}` as Href)}
              />
            )}
          </>
        )}
      </ScrollView>
      <View style={styles.urge}>
        <Button label="I want to scroll" variant="pill" ink={{ fg: sky.ink }} onPress={() => router.push('/urge')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  date: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line },
  hero: { gap: space.sm },
  quote: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  quoteLong: { fontFamily: fonts.display, fontSize: type.quoteLong.size, lineHeight: type.quoteLong.line },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  progress: { flexDirection: 'row', alignItems: 'center', gap: space.lg, marginTop: space.sm },
  stat: { fontFamily: fonts.display, fontSize: type.stat.size, lineHeight: type.stat.line },
  rows: { gap: space.sm, marginTop: space.sm },
  flex: { flex: 1 },
  scroll: { gap: space.lg, paddingBottom: space.lg },
  urge: { marginBottom: space.lg },
});
