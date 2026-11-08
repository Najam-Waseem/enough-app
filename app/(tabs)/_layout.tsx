import { Text } from 'react-native';
import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { fonts, type } from '@/ui/tokens';

type IconName = keyof typeof MaterialIcons.glyphMap;

const tabs: { name: string; title: string; icon: IconName }[] = [
  { name: 'today', title: 'Today', icon: 'wb-sunny' },
  { name: 'library', title: 'Library', icon: 'menu-book' },
  { name: 'saved', title: 'Saved', icon: 'bookmark-border' },
  { name: 'settings', title: 'Settings', icon: 'settings' },
];

export default function TabsLayout() {
  const { c } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.text2,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border },
        tabBarLabelStyle: { fontFamily: fonts.sans, fontSize: type.caption.size },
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
            tabBarLabel: ({ color }) => (
              <Text maxFontSizeMultiplier={1.2} style={{ color, fontFamily: fonts.sans, fontSize: type.caption.size }}>
                {t.title}
              </Text>
            ),
            tabBarIcon: ({ color, size }) => <MaterialIcons name={t.icon} color={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
