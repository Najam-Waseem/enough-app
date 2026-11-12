import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

export type IconName = keyof typeof Ionicons.glyphMap;

// A plan row: a round icon tile, the title, and how long it takes. Done rows show a tick and can't be opened again.
// Pressing tips the card back a little in 3D, unless the phone asks for less motion.
export function Row({ title, detail, onPress, icon, done }: { title: string; detail: string; onPress?: () => void; icon?: IconName; done?: boolean }) {
  const { c } = useTheme();
  const still = useReduceMotion();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${detail}`}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: c.surface, borderColor: c.border },
        pressed && { backgroundColor: c.surfaceVariant },
        pressed && !still && { transform: [{ perspective: 600 }, { rotateX: '10deg' }, { scale: 0.98 }] },
      ]}
    >
      {icon && (
        <View style={[styles.tile, { backgroundColor: done ? 'transparent' : c.accentContainer, borderColor: done ? c.go : 'transparent' }]}>
          <Ionicons name={done ? 'checkmark' : icon} size={20} color={done ? c.go : c.accent} />
        </View>
      )}
      <Text style={[styles.title, { color: done ? c.text2 : c.text }]}>{title}</Text>
      <Text style={[styles.detail, { color: done ? c.go : c.text2 }]}>{detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: touch.mainButton,
    borderWidth: 1,
    borderRadius: radius.row,
    paddingHorizontal: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  tile: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontFamily: fonts.sansStrong, fontSize: type.ui.size, lineHeight: type.ui.line },
  detail: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line },
});
