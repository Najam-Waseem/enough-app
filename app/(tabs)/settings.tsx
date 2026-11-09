import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { localDate } from '@/core/dates';
import { DEFAULT_SETTINGS, type Settings as AppSettings } from '@/core/sessionPlanner';
import { DECK_SIZES, MIXES, RECALL_CAPS } from '@/core/settings';
import { libraryInfo, refreshQuoteFeed } from '@/data/quoteFeed';
import { loadSettings, saveSetting } from '@/data/repos/settings';
import { resetHistory } from '@/data/repos/sessions';
import { makeCardsDue } from '@/data/repos/srs';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { fonts, space, type } from '@/ui/tokens';

export default function Settings() {
  const { c } = useTheme();
  const [info, setInfo] = useState<{ count: number; fetchedAt: number | null } | null>(null);
  const [note, setNote] = useState('');
  const [s, setS] = useState<AppSettings>(DEFAULT_SETTINGS);
  const load = useCallback(() => {
    libraryInfo().then(setInfo).catch(console.error);
    loadSettings().then(setS).catch(console.error);
  }, []);
  useFocusEffect(useCallback(() => void load(), [load]));

  const choose = (name: 'deckSize' | 'recallCap' | 'curatedShare', value: number) => {
    setS({ ...s, [name]: value });
    saveSetting(name, value).catch(console.error);
  };
  const update = async () => {
    setNote('Updating.');
    const added = await refreshQuoteFeed(true);
    setNote(added === null ? "You're offline. Everything you've saved is still here." : `Added ${added} quotes.`);
    load();
  };

  const when = info?.fetchedAt ? new Date(info.fetchedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'not yet';
  return (
    <Screen title="Settings">
      <ScrollView contentContainerStyle={styles.list}>
        <Text style={[styles.head, { color: c.text2 }]}>Quotes a day</Text>
        <View style={styles.chips}>
          {DECK_SIZES.map((n) => (
            <Chip key={n} label={String(n)} on={s.deckSize === n} onPress={() => choose('deckSize', n)} />
          ))}
        </View>

        <Text style={[styles.head, { color: c.text2 }]}>Recall cards a day</Text>
        <View style={styles.chips}>
          {RECALL_CAPS.map((n) => (
            <Chip key={n} label={n === 0 ? 'None' : String(n)} on={s.recallCap === n} onPress={() => choose('recallCap', n)} />
          ))}
        </View>

        <Text style={[styles.head, { color: c.text2 }]}>Quote mix</Text>
        <View style={styles.chips}>
          {MIXES.map((m) => (
            <Chip key={m.label} label={m.label} on={s.curatedShare === m.share} onPress={() => choose('curatedShare', m.share)} />
          ))}
        </View>
        <Body>Hand-picked quotes are the Stoic, modern and historical ones. The rest come from the public feed and show as Unverified.</Body>

        <Text style={[styles.head, { color: c.text2 }]}>Quote library</Text>
        <Body>{info ? `${info.count} quotes. Last updated: ${when}.` : ' '}</Body>
        <Button label="Update quotes" variant="outline" onPress={() => update().catch(console.error)} />
        {note !== '' && <Body>{note}</Body>}

        {__DEV__ && (
          <>
            <Text style={[styles.head, { color: c.text2 }]}>Development only</Text>
            <Button label="Reset today (development only)" variant="outline" onPress={() => resetHistory().catch(console.error)} />
            <Button label="Make recall cards due (development only)" variant="outline" onPress={() => makeCardsDue(localDate()).catch(console.error)} />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm, paddingBottom: space.xl },
  head: { fontFamily: fonts.sansStrong, fontSize: type.label.size, lineHeight: type.label.line, marginTop: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
