import { BackHandler, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '@/hooks/useTheme';
import { useToday } from '@/hooks/useToday';
import { Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { fonts, space, type } from '@/ui/tokens';

// The day ends here on purpose. Close is the main action.
export default function Done() {
  const { c } = useTheme();
  const today = useToday();
  const summary = today ? `You finished ${today.doneCount} of ${today.steps.length} today.` : ' ';

  return (
    <Screen bottom>
      <View style={styles.center}>
        <Svg width={96} height={96} viewBox="0 0 96 96" accessibilityElementsHidden importantForAccessibility="no">
          <Circle cx={48} cy={48} r={42} fill="none" stroke={c.accent} strokeWidth={6} />
          <Path d="M32 49l11 11 21-23" fill="none" stroke={c.accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
        <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
          That's enough for today.
        </Text>
        <Text style={[styles.summary, { color: c.text2 }]}>{summary}</Text>
      </View>
      <Button label="Close the app" onPress={() => BackHandler.exitApp()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  title: { fontFamily: fonts.serif, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line, textAlign: 'center' },
  summary: { fontFamily: fonts.sans, fontSize: type.ui.size, lineHeight: type.ui.line, textAlign: 'center' },
});
