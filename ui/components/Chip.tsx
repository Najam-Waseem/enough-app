import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

// One choice out of several. The chosen one is filled violet and announced as "selected".
export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: on }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.chip, on ? { backgroundColor: c.accent, borderColor: c.accent } : { backgroundColor: c.surface, borderColor: c.border }]}
    >
      <Text style={[styles.text, { color: on ? c.onAccent : c.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: touch.min, borderWidth: 1.5, borderRadius: radius.pill, paddingHorizontal: space.lg, justifyContent: 'center' },
  text: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line },
});
