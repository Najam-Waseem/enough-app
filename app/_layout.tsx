import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Newsreader_400Regular } from '@expo-google-fonts/newsreader';
import { BricolageGrotesque_600SemiBold, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { Figtree_400Regular, Figtree_700Bold } from '@expo-google-fonts/figtree';
import { getDb } from '@/data/db';
import { refreshQuoteFeed } from '@/data/quoteFeed';
import { refreshNews } from '@/data/newsFeed';
import { refreshVideos } from '@/data/videoFeed';
import { usePrefs } from '@/store/prefs';
import { loadPrefsIntoStore } from '@/services/prefs';
import { useTheme } from '@/hooks/useTheme';
import { useAppLock } from '@/hooks/useAppLock';
import { useResume } from '@/hooks/useResume';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { scheme, c } = useTheme();
  // Registered under the family names in ui/tokens.ts.
  const [fontsLoaded] = useFonts({
    Newsreader: Newsreader_400Regular,
    Figtree: Figtree_400Regular,
    'Figtree-Bold': Figtree_700Bold,
    'Bricolage-ExtraBold': BricolageGrotesque_800ExtraBold,
    'Bricolage-SemiBold': BricolageGrotesque_600SemiBold,
  });
  const [dbReady, setDbReady] = useState(false);
  const { locked, tryUnlock } = useAppLock();
  useResume();

  // Ask once each time the app locks; after a cancel, the button asks again.
  useEffect(() => {
    if (locked) tryUnlock().catch(console.error);
  }, [locked]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    getDb()
      .then(() => loadPrefsIntoStore())
      .then(() => {
        setDbReady(true);
        refreshQuoteFeed().catch(() => {}); // weekly, in the background; offline is fine
        if (usePrefs.getState().prefs.newsOn) refreshNews().catch(() => {}); // every 12 hours at most
        if (usePrefs.getState().prefs.watchOn) refreshVideos().catch(() => {}); // same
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
      {/* Covers the app instead of replacing it, so you come back to the same place. */}
      {locked && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: c.bg }]}>
          <Screen title="Enough is locked" bottom>
            <Body>Use your fingerprint or your phone's PIN to open it.</Body>
            <Button label="Unlock" onPress={() => void tryUnlock().catch(console.error)} />
          </Screen>
        </View>
      )}
    </>
  );
}
