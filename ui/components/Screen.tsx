import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { fonts, space, type } from '@/ui/tokens';

// Edge-to-edge screen with an optional title. Pads for the status bar, and for the nav bar when `bottom`.
// bg and ink: a screen that is one colour field (the night sky on Done) instead of the usual ground.
export function Screen({ title, bottom, children, bg, ink }: { title?: string; bottom?: boolean; children?: ReactNode; bg?: string; ink?: string }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.root,
        { backgroundColor: bg ?? c.bg, paddingTop: insets.top + space.xl, paddingBottom: bottom ? insets.bottom + space.lg : 0 },
      ]}
    >
      {title && (
        <Text accessibilityRole="header" style={[styles.title, { color: ink ?? c.text }]}>
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}

// tone 'error' is for a message that says something failed or is blocked.
export function Body({ children, tone }: { children: ReactNode; tone?: 'error' }) {
  const { c } = useTheme();
  return <Text style={[styles.body, { color: tone === 'error' ? c.error : c.text2 }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: space.xl, gap: space.md },
  title: { fontFamily: fonts.display, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  body: { fontFamily: fonts.sans, fontSize: type.ui.size, lineHeight: type.ui.line },
});
