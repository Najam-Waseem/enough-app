import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Newsreader_400Regular } from '@expo-google-fonts/newsreader';
import { Inter_400Regular, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { getDb } from '@/data/db';
import { refreshQuoteFeed } from '@/data/quoteFeed';
import { loadPrefsIntoStore } from '@/services/prefs';
import { useTheme } from '@/hooks/useTheme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { scheme, c } = useTheme();
  // Registered under the family names in ui/tokens.ts.
  const [fontsLoaded] = useFonts({
    Newsreader: Newsreader_400Regular,
    Inter: Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
  });
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    getDb()
      .then(() => loadPrefsIntoStore())
      .then(() => {
        setDbReady(true);
        refreshQuoteFeed().catch(() => {}); // weekly, in the background; offline is fine
      })
      .catch((e) => {
        console.error('Database setup failed', e);
        setDbReady(true); // still show the app; screens handle missing data
      });
  }, []);

  const ready = fontsLoaded && dbReady;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
    </>
  );
}
