import { Body, Screen } from '@/ui/components/Screen';
import { Button } from '@/ui/components/Button';
import { resetHistory } from '@/data/repos/sessions';

export default function Settings() {
  return (
    <Screen title="Settings">
      <Body>Settings come in a later milestone.</Body>
      {__DEV__ && <Button label="Reset today (development only)" variant="outline" onPress={() => resetHistory().catch(console.error)} />}
    </Screen>
  );
}
