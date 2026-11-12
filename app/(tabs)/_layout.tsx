import { StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { fonts, type } from '@/ui/tokens';

type IconName = keyof typeof Ionicons.glyphMap;

// Outline when idle, solid when chosen, on a pill as Material's navigation bar does.
const tabs: { name: string; title: string; icon: IconName; chosen: IconName }[] = [
  { name: 'today', title: 'Today', icon: 'sunny-outline', chosen: 'sunny' },
  { name: 'library', title: 'Library', icon: 'library-outline', chosen: 'library' },
  { name: 'saved', title: 'Saved', icon: 'bookmark-outline', chosen: 'bookmark' },
  { name: 'settings', title: 'Settings', icon: 'settings-outline', chosen: 'settings' },
];

export default function TabsLayout() {
  const { c } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.text2,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border, height: 72, paddingTop: 8 },
        tabBarShowLabel: true, // labels always visible
        sceneStyle: { backgroundColor: c.bg },
      }}
    >
      {tabs.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarAccessibilityLabel: t.title,
            // Capped so four labels still fit side by side at the largest text size.
            tabBarLabel: ({ color, focused }) => (
              <Text maxFontSizeMultiplier={1.2} style={{ color: focused ? c.text : color, fontFamily: focused ? fonts.sansStrong : fonts.sans, fontSize: type.caption.size }}>
                {t.title}
              </Text>
            ),
            tabBarIcon: ({ color, focused }) => (
              <View style={[styles.pill, focused && { backgroundColor: c.accentContainer }]}>
                <Ionicons name={focused ? t.chosen : t.icon} color={color} size={22} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  pill: { width: 64, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
