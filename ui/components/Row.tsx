import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

// A plan row on Today. Disabled rows (done or empty) can't be opened again.
export function Row({ title, detail, onPress }: { title: string; detail: string; onPress?: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${detail}`}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={[styles.row, { backgroundColor: c.surface, borderColor: c.border }]}
    >
      <Text style={[styles.title, { color: c.text }]}>{title}</Text>
      <Text style={[styles.detail, { color: c.text2 }]}>{detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: touch.mainButton,
    borderWidth: 1,
    borderRadius: radius.row,
    paddingHorizontal: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontFamily: fonts.sansStrong, fontSize: type.ui.size, lineHeight: type.ui.line },
  detail: { fontFamily: fonts.sans, fontSize: type.label.size, lineHeight: type.label.line },
});
