import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { localDate } from '@/core/dates';
import { libraryInfo, refreshQuoteFeed } from '@/data/quoteFeed';
import { resetHistory } from '@/data/repos/sessions';
import { makeCardsDue } from '@/data/repos/srs';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';

export default function Settings() {
  const [info, setInfo] = useState<{ count: number; fetchedAt: number | null } | null>(null);
  const [note, setNote] = useState('');
  const load = useCallback(() => libraryInfo().then(setInfo).catch(console.error), []);
  useFocusEffect(useCallback(() => void load(), [load]));

  const update = async () => {
    setNote('Updating.');
    const added = await refreshQuoteFeed(true);
    setNote(added === null ? "You're offline. Everything you've saved is still here." : `Added ${added} quotes.`);
    load();
  };

  const when = info?.fetchedAt ? new Date(info.fetchedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'not yet';
  return (
    <Screen title="Settings">
      <Body>{info ? `${info.count} quotes in your library. Last updated: ${when}.` : ' '}</Body>
      <Button label="Update quotes" variant="outline" onPress={() => update().catch(console.error)} />
      {note !== '' && <Body>{note}</Body>}
      {__DEV__ && (
        <>
          <Button label="Reset today (development only)" variant="outline" onPress={() => resetHistory().catch(console.error)} />
          <Button label="Make recall cards due (development only)" variant="outline" onPress={() => makeCardsDue(localDate()).catch(console.error)} />
        </>
      )}
    </Screen>
  );
}
