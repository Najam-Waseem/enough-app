import { useCallback, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { localDate } from '@/core/dates';
import { DEFAULT_SETTINGS, type Settings as AppSettings } from '@/core/sessionPlanner';
import { DECK_SIZES, MIXES, READER_FONTS, READER_SIZES, RECALL_CAPS, REMINDER_TIMES, SWAP_TIMES, THEMES, reminderLabel, type Prefs } from '@/core/settings';
import { libraryInfo, refreshQuoteFeed } from '@/data/quoteFeed';
import { loadSettings, saveSetting } from '@/data/repos/settings';
import { resetHistory } from '@/data/repos/sessions';
import { makeCardsDue } from '@/data/repos/srs';
import { backupFileName, parseBackup } from '@/core/backup';
import { exportBackup, restoreBackup } from '@/data/exportImport';
import { readBackupFile, saveBackupFile } from '@/services/backupFile';
import { changePref, loadPrefsIntoStore } from '@/services/prefs';
import { sendTestReminder } from '@/services/reminder';
import { DEFAULT_WPM } from '@/core/readingSpeed';
import { canLock, unlock } from '@/services/appLock';
import { refreshNews } from '@/data/newsFeed';
import { refreshVideos } from '@/data/videoFeed';
import { usePrefs } from '@/store/prefs';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { fonts, space, type } from '@/ui/tokens';

const NOTIFICATIONS_OFF = "Notifications are off for Enough. You can turn them on in your phone's settings.";

export default function Settings() {
  const { c } = useTheme();
  const prefs = usePrefs((p) => p.prefs);
  const [info, setInfo] = useState<{ count: number; fetchedAt: number | null } | null>(null);
  const [note, setNote] = useState('');
  // A note under a section; `error` shows it in the error colour.
  type Note = { text: string; error?: boolean };
  const [reminderNote, setReminderNote] = useState<Note>({ text: '' });
  const [backupNote, setBackupNote] = useState<Note>({ text: '' });
  const [lockNote, setLockNote] = useState('');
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
  const setPref = async <K extends keyof Prefs>(name: K, value: Prefs[K]) => {
    const result = await changePref(name, value);
    if (name === 'reminder') setReminderNote(result === 'denied' ? { text: NOTIFICATIONS_OFF, error: true } : { text: '' });
  };
  // Turning the lock on asks for your fingerprint first, so you know it works before it is needed.
  const setLock = async (want: boolean) => {
    if (want && !(await canLock())) return setLockNote('Set a screen lock on your phone first, then turn this on.');
    if (want && !(await unlock())) return setLockNote('');
    await changePref('lock', want);
    setLockNote(want ? 'Enough now asks for your fingerprint or PIN when you open it.' : '');
  };
  const setNews = async (on: boolean) => {
    await changePref('newsOn', on);
    if (on) refreshNews().catch(() => {}); // the first edition can be ready by the time you look at Today
  };
  const setWatch = async (on: boolean) => {
    await changePref('watchOn', on);
    if (on) refreshVideos().catch(() => {});
  };
  const testReminder = async () => {
    try {
      setReminderNote((await sendTestReminder()) === 'sent' ? { text: 'A test reminder will arrive in a few seconds.' } : { text: NOTIFICATIONS_OFF, error: true });
    } catch (e) {
      console.error(e);
      setReminderNote({ text: "The test reminder couldn't be sent.", error: true });
    }
  };
  const exportIt = async () => {
    try {
      const now = new Date();
      const saved = await saveBackupFile(JSON.stringify(await exportBackup()), backupFileName(now));
      setBackupNote({ text: saved === null ? '' : `Saved ${backupFileName(now)}.` });
    } catch (e) {
      console.error(e);
      setBackupNote({ text: "The backup couldn't be saved. Nothing was changed.", error: true });
    }
  };
  const importIt = async () => {
    try {
      const text = await readBackupFile();
      if (text === null) return;
      const parsed = parseBackup(text);
      if (!parsed.ok) return setBackupNote({ text: parsed.reason, error: true });
      const result = await restoreBackup(parsed.backup);
      if (!result.ok) return setBackupNote({ text: result.reason, error: true });
      await loadPrefsIntoStore();
      load();
      setBackupNote({ text: `Restored ${result.added} items.` });
    } catch (e) {
      console.error(e);
      setBackupNote({ text: "The backup couldn't be read. Nothing was changed.", error: true });
    }
  };
  const update = async () => {
    setNote('Updating.');
    const added = await refreshQuoteFeed(true);
    setNote(added === null ? "You're offline. Everything you've saved is still here." : `Added ${added} quotes.`);
    load();
  };

  const when = info?.fetchedAt ? new Date(info.fetchedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'not yet';
  const head = [styles.head, { color: c.text2 }];
  return (
    <Screen title="Settings">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        <Text style={head}>Quotes a day</Text>
        <View style={styles.chips}>
          {DECK_SIZES.map((n) => (
            <Chip key={n} label={String(n)} on={s.deckSize === n} onPress={() => choose('deckSize', n)} />
          ))}
        </View>

        <Text style={head}>Recall cards a day</Text>
        <View style={styles.chips}>
          {RECALL_CAPS.map((n) => (
            <Chip key={n} label={n === 0 ? 'None' : String(n)} on={s.recallCap === n} onPress={() => choose('recallCap', n)} />
          ))}
        </View>

        <Text style={head}>Quote mix</Text>
        <View style={styles.chips}>
          {MIXES.map((m) => (
            <Chip key={m.label} label={m.label} on={s.curatedShare === m.share} onPress={() => choose('curatedShare', m.share)} />
          ))}
        </View>
        <Body>Hand-picked quotes are the Stoic, modern and historical ones. The rest come from the public feed and show as Unverified.</Body>

        <Text style={head}>Daily reminder</Text>
        <View style={styles.chips}>
          {REMINDER_TIMES.map((m) => (
            <Chip key={m} label={reminderLabel(m)} on={prefs.reminder === m} onPress={() => void setPref('reminder', m)} />
          ))}
        </View>
        <Button label="Send a test reminder" variant="outline" onPress={() => void testReminder()} />
        {reminderNote.text !== '' && <Body tone={reminderNote.error ? 'error' : undefined}>{reminderNote.text}</Body>}

        <Text style={head}>Late-night swap</Text>
        <View style={styles.chips}>
          {SWAP_TIMES.map((m) => (
            <Chip key={m} label={reminderLabel(m)} on={prefs.swapFrom === m} onPress={() => void setPref('swapFrom', m)} />
          ))}
        </View>
        <Body>From this time until 5:00, Enough opens on your short read instead of the whole day.</Body>

        <Text style={head}>Theme</Text>
        <View style={styles.chips}>
          {THEMES.map((t) => (
            <Chip key={t} label={t.charAt(0).toUpperCase() + t.slice(1)} on={prefs.theme === t} onPress={() => void setPref('theme', t)} />
          ))}
        </View>

        <Text style={head}>Reading text size</Text>
        <View style={styles.chips}>
          {READER_SIZES.map((r) => (
            <Chip key={r.size} label={r.label} on={prefs.readerSize === r.size} onPress={() => void setPref('readerSize', r.size)} />
          ))}
        </View>

        <Text style={head}>Reading font</Text>
        <View style={styles.chips}>
          {READER_FONTS.map((f) => (
            <Chip key={f.font} label={f.label} on={prefs.readerFont === f.font} onPress={() => void setPref('readerFont', f.font)} />
          ))}
        </View>

        <Text style={head}>Reading speed</Text>
        <Body>{`About ${prefs.wpm} words a minute${prefs.wpm === DEFAULT_WPM ? ', the usual starting point' : ''}. Read times use this.`}</Body>
        <Button label="Time my reading" variant="outline" onPress={() => router.push('/calibrate' as Href)} />

        <Text style={head}>News</Text>
        <View style={styles.chips}>
          <Chip label="Off" on={!prefs.newsOn} onPress={() => void setNews(false).catch(console.error)} />
          <Chip label="On" on={prefs.newsOn} onPress={() => void setNews(true).catch(console.error)} />
        </View>
        <Body>Up to five items a day, three on AI and tech and two on the economy, from eight outlets. It is fetched when you open the app, twice a day at most, and there is no refresh.</Body>

        <Text style={head}>Watch</Text>
        <View style={styles.chips}>
          <Chip label="Off" on={!prefs.watchOn} onPress={() => void setWatch(false).catch(console.error)} />
          <Chip label="On" on={prefs.watchOn} onPress={() => void setWatch(true).catch(console.error)} />
        </View>
        <Body>One video a day, 15 to 20 minutes, from ten channels on Stoicism, history and living well. It plays here, nothing plays on its own, and there is no next video.</Body>

        <Text style={head}>Reduce motion</Text>
        <View style={styles.chips}>
          <Chip label="Off" on={!prefs.reduceMotion} onPress={() => void setPref('reduceMotion', false)} />
          <Chip label="On" on={prefs.reduceMotion} onPress={() => void setPref('reduceMotion', true)} />
        </View>
        <Body>Stops the moving sun, the breathing circle's movement, the card turns and the fades. Your phone's own Remove animations setting does the same.</Body>

        <Text style={head}>App lock</Text>
        <View style={styles.chips}>
          <Chip label="Off" on={!prefs.lock} onPress={() => void setLock(false).catch(console.error)} />
          <Chip label="On" on={prefs.lock} onPress={() => void setLock(true).catch(console.error)} />
        </View>
        <Body>{lockNote || 'Asks for your fingerprint or phone PIN when you open Enough, and again after it has been away for 30 seconds.'}</Body>

        <Text style={head}>Backup</Text>
        <Body>Your saves, highlights, journal, recall history and settings, in one file you keep.</Body>
        <Button label="Export a backup" variant="outline" onPress={() => void exportIt()} />
        <Button label="Restore from a backup" variant="outline" onPress={() => void importIt()} />
        {backupNote.text !== '' && <Body tone={backupNote.error ? 'error' : undefined}>{backupNote.text}</Body>}

        <Text style={head}>Quote library</Text>
        <Body>{info ? `${info.count} quotes. Last updated: ${when}.` : ' '}</Body>
        <Button label="Update quotes" variant="outline" onPress={() => update().catch(console.error)} />
        {note !== '' && <Body>{note}</Body>}
        {/* ZenQuotes asks for this credit, with a link, when its free API is used. */}
        <Button label="Some quotes are provided by ZenQuotes API" variant="text" onPress={() => void Linking.openURL('https://zenquotes.io/')} />

        {__DEV__ && (
          <>
            <Text style={head}>Development only</Text>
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
