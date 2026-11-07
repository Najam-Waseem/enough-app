import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

type Props = { label: string; onPress: () => void; variant?: 'primary' | 'outline' | 'text'; flex?: boolean };

export function Button({ label, onPress, variant = 'primary', flex }: Props) {
  const { c } = useTheme();
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'text' ? styles.text : { minHeight: touch.mainButton },
        primary && { backgroundColor: c.accent },
        variant === 'outline' && { borderWidth: 1.5, borderColor: c.accent },
        flex && { flex: 1 },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text style={[styles.label, { color: primary ? c.onAccent : variant === 'text' ? c.text2 : c.accent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.button, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg },
  text: { minHeight: touch.min },
  label: { fontFamily: fonts.sansStrong, fontSize: type.ui.size, lineHeight: type.ui.line },
});
