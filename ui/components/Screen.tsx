import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { fonts, space, type } from '@/ui/tokens';

// Edge-to-edge screen with a title. Body text is plain UI text unless children say otherwise.
export function Screen({ title, children }: { title: string; children?: ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { backgroundColor: c.bg, paddingTop: insets.top + space.xl }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export function Body({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  return <Text style={[styles.body, { color: c.text2 }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: space.lg, gap: space.md },
  title: { fontFamily: fonts.serif, fontSize: type.quoteHero.size, lineHeight: type.quoteHero.line },
  body: { fontFamily: fonts.sans, fontSize: type.ui.size, lineHeight: type.ui.line },
});
