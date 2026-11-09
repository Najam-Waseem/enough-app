import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

// One choice out of several. Selected state is shown by colour and announced as "selected".
export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: on }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.chip, { borderColor: on ? c.accent : c.border, backgroundColor: on ? c.accentContainer : c.surface }]}
    >
      <Text style={[styles.text, { color: on ? c.accent : c.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: touch.min, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: space.lg, justifyContent: 'center' },
  text: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line },
});
