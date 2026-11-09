import { Appearance } from 'react-native';
import { REMINDER_OFF, type Prefs } from '@/core/settings';
import { loadPrefs, savePref } from '@/data/repos/settings';
import { usePrefs } from '@/store/prefs';
import { setReminder } from './reminder';

const applyTheme = (theme: Prefs['theme']) => Appearance.setColorScheme(theme === 'system' ? 'unspecified' : theme);

// At launch: read the saved preferences into the store and apply the theme.
export async function loadPrefsIntoStore() {
  const prefs = await loadPrefs();
  applyTheme(prefs.theme);
  usePrefs.setState({ prefs, loaded: true });
}

// Saves one preference, updates the screen state and applies its side effect.
// The reminder is only kept when the phone allows notifications; the result says what happened.
export async function changePref<K extends keyof Prefs>(name: K, value: Prefs[K]): Promise<'ok' | 'denied'> {
  if (name === 'reminder') {
    const outcome = await setReminder(value as number);
    if (outcome === 'denied') {
      await savePref('reminder', REMINDER_OFF);
      usePrefs.setState((s) => ({ prefs: { ...s.prefs, reminder: REMINDER_OFF } }));
      return 'denied';
    }
  }
  if (name === 'theme') applyTheme(value as Prefs['theme']);
  await savePref(name, typeof value === 'boolean' ? (value ? 1 : 0) : (value as string | number));
  usePrefs.setState((s) => ({ prefs: { ...s.prefs, [name]: value } }));
  return 'ok';
}
