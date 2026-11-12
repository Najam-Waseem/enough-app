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
  // On a colour field (Today) the button takes the field's colours instead of orange, which would vanish on the sunset:
  // fg is the label (and the ring of an outline), fill the body of a primary button.
  ink?: { fg: string; fill?: string };
};

// Pills. primary: filled orange, the one main action. outline and pill: an orange ring. text: a quiet action.
// Pressing sinks the button a little, unless the phone asks for less motion.
export function Button({ label, onPress, variant = 'primary', flex, disabled, ink }: Props) {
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
        primary && { backgroundColor: ink?.fill ?? c.accent },
        outlined && { borderWidth: 2, borderColor: ink?.fg ?? c.accent },
        flex && { flex: 1 },
        disabled && { opacity: 0.4 },
        pressed && !disabled && (still ? { opacity: 0.75 } : { transform: [{ scale: 0.97 }], opacity: 0.9 }),
      ]}
    >
      <Text style={[styles.label, { color: ink ? ink.fg : primary ? c.onAccent : variant === 'text' ? c.text2 : c.accent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.button, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl },
  small: { minHeight: touch.min },
  label: { fontFamily: fonts.sansStrong, fontSize: type.ui.size, lineHeight: type.ui.line },
});
