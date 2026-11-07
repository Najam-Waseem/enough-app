import { localDate } from '@/core/dates';
import { resetHistory } from '@/data/repos/sessions';
import { makeCardsDue } from '@/data/repos/srs';
import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';

export default function Settings() {
  return (
    <Screen title="Settings">
      <Body>Settings come in a later milestone.</Body>
      {__DEV__ && (
        <>
          <Button label="Reset today (development only)" variant="outline" onPress={() => resetHistory().catch(console.error)} />
          <Button label="Make recall cards due (development only)" variant="outline" onPress={() => makeCardsDue(localDate()).catch(console.error)} />
        </>
      )}
    </Screen>
  );
}
