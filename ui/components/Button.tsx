import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'pill' | 'text';
  flex?: boolean;
  disabled?: boolean;
  // For a screen that is one colour field (the night on Done): the button's own fill and label colour.
  colors?: { fill: string; label: string };
};

// Pills. primary: filled orange, the one main action. outline and pill: an orange ring. text: a quiet action.
// Pressing sinks the button a little, unless the phone asks for less motion.
export function Button({ label, onPress, variant = 'primary', flex, disabled, colors }: Props) {
  const { c } = useTheme();
  const still = useReduceMotion();
  const primary = variant === 'primary';
  const outlined = variant === 'outline' || variant === 'pill';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'text' || variant === 'pill' ? styles.small : { minHeight: touch.mainButton },
        primary && { backgroundColor: colors?.fill ?? c.accent },
        outlined && { borderWidth: 2, borderColor: c.accent },
        flex && { flex: 1 },
        disabled && { opacity: 0.4 },
        pressed && !disabled && (still ? { opacity: 0.75 } : { transform: [{ scale: 0.97 }], opacity: 0.9 }),
      ]}
    >
      <Text style={[styles.label, { color: primary ? (colors?.label ?? c.onAccent) : variant === 'text' ? c.text2 : c.accent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.button, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl },
  small: { minHeight: touch.min },
  label: { fontFamily: fonts.sansStrong, fontSize: type.ui.size, lineHeight: type.ui.line },
});
