import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useToday, type Step } from '@/hooks/useToday';
import { inSwapHours } from '@/core/settings';
import { usePrefs } from '@/store/prefs';
import { useSession } from '@/store/session';
import { Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { ProgressRing } from '@/ui/components/ProgressRing';
import { Row, type IconName } from '@/ui/components/Row';
import { Sun } from '@/ui/components/Sun';
import { fields, fonts, radius, space, type, type FieldName } from '@/ui/tokens';

// Today's top card takes a soft tint of the time of day, and turns to night once the set is done.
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
  const { scheme } = useTheme();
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
  if (!today) return <Screen />;

  const { plan, steps, doneCount, allDone } = today;
  const next = steps.find((s) => !s.done);
  // The day's line: the first short quote of the deck, so the screen stays a screen. The deck still shows them all.
  const hero = plan.quotes.find((q) => q.text.length <= 160) ?? plan.quotes[0];
  const long = (hero?.text.length ?? 0) > 120;
  const unverified = hero?.status === 'unchecked';
  const dateLabel = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const part = fieldFor(new Date().getHours(), allDone);
  const sky = fields[scheme][part];

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} style={styles.flex} contentContainerStyle={styles.scroll}>
        <View style={[styles.sky, { backgroundColor: sky.bg }]}>
        {/* Date and progress share the top line, so the whole day fits on one screen. */}
        <View style={styles.top}>
          <Sun mood={part} size={52} />
          <View style={styles.flex}>
            <Text style={[styles.date, { color: sky.ink2 }]}>{dateLabel}</Text>
            {steps.length > 0 && (
              <Text style={[styles.stat, { color: sky.ink }]}>
                {allDone ? 'All done' : `${doneCount} of ${steps.length} done`}
              </Text>
            )}
          </View>
          {steps.length > 0 && <ProgressRing done={doneCount} total={steps.length} stroke={sky.ring} track={sky.track} size={48} />}
        </View>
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

        </View>

        {steps.length === 0 ? (
          <Text style={[styles.meta, { color: sky.ink2 }]}>Nothing is planned for today. That's enough for today.</Text>
        ) : (
          <>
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
      {/* The one main action sits low, in the thumb's reach, with the urge button just under it. */}
      <View style={styles.actions}>
        {steps.length > 0 && (
          <Button
            label={allDone ? 'Finish today' : doneCount === 0 ? 'Start today' : 'Continue today'}
            onPress={() => router.push((allDone ? '/done' : next!.href) as Href)}
          />
        )}
        <Button label="I want to scroll" variant="pill" onPress={() => router.push('/urge')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sky: { borderRadius: radius.quoteCard, padding: space.lg, gap: space.md },
  date: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line },
  hero: { gap: space.sm },
  quote: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  quoteLong: { fontFamily: fonts.display, fontSize: type.quoteLong.size, lineHeight: type.quoteLong.line },
  meta: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  stat: { fontFamily: fonts.display, fontSize: type.stat.size, lineHeight: type.stat.line },
  rows: { gap: space.sm },
  flex: { flex: 1 },
  scroll: { gap: space.md, paddingBottom: space.sm },
  actions: { gap: space.sm, paddingTop: space.sm, marginBottom: space.md },
});
