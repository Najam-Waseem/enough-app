import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { fonts, radius, space, touch, type } from '@/ui/tokens';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'pill' | 'text';
  flex?: boolean;
  disabled?: boolean;
};

export function Button({ label, onPress, variant = 'primary', flex, disabled }: Props) {
  const { c } = useTheme();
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
        variant === 'pill' && { borderRadius: radius.pill },
        primary && { backgroundColor: c.accent },
        outlined && { borderWidth: 1.5, borderColor: c.accent },
        flex && { flex: 1 },
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 },
      ]}
    >
      <Text style={[styles.label, { color: primary ? c.onAccent : variant === 'text' ? c.text2 : c.accent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.button, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg },
  small: { minHeight: touch.min },
  label: { fontFamily: fonts.sansStrong, fontSize: type.ui.size, lineHeight: type.ui.line },
});
