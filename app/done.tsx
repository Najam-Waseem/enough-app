import { BackHandler, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useToday } from '@/hooks/useToday';
import { Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fields, fonts, space, type } from '@/ui/tokens';

// The day ends here on purpose, under the night sky that Today's card turns to. Close is the main action.
export default function Done() {
  const today = useToday();
  const summary = today ? `You finished ${today.doneCount} of ${today.steps.length} today.` : ' ';
  const night = fields.light.night; // the same in both schemes

  return (
    <Screen bottom bg={night.bg} ink={night.ink}>
      <View style={styles.center}>
        <Svg width={96} height={96} viewBox="0 0 96 96" accessibilityElementsHidden importantForAccessibility="no">
          <Circle cx={48} cy={48} r={42} fill="none" stroke={night.ring} strokeWidth={7} />
          <Path d="M32 49l11 11 21-23" fill="none" stroke={night.ring} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
        <Text accessibilityRole="header" style={[styles.title, { color: night.ink }]}>
          That's enough for today.
        </Text>
        <Text style={[styles.summary, { color: night.ink2 }]}>{summary}</Text>
      </View>
      <Button label="Close the app" onPress={() => BackHandler.exitApp()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  title: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line, textAlign: 'center' },
  summary: { fontFamily: fonts.sans, fontSize: type.ui.size, lineHeight: type.ui.line, textAlign: 'center' },
});
