import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { LOCK_AFTER_MS } from '@/core/settings';
import { usePrefs } from '@/store/prefs';
import { unlock } from '@/services/appLock';

// Locked at launch when the lock is on, and again after the app has been away for LOCK_AFTER_MS.
// The unlock prompt itself sends the app to the background briefly, which is why short absences are ignored.
export function useAppLock() {
  const on = usePrefs((s) => s.prefs.lock);
  const loaded = usePrefs((s) => s.loaded);
  const [locked, setLocked] = useState(true);
  const seenLoad = useRef(false);
  const leftAt = useRef<number | null>(null);

  // Turning the lock on in Settings already asked for your fingerprint, so it does not lock straight away.
  useEffect(() => {
    if (!loaded) return;
    if (!seenLoad.current) seenLoad.current = true;
    else if (on) setLocked(false);
  }, [on, loaded]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') leftAt.current = Date.now();
      if (state === 'active' && leftAt.current !== null) {
        if (usePrefs.getState().prefs.lock && Date.now() - leftAt.current >= LOCK_AFTER_MS) setLocked(true);
        leftAt.current = null;
      }
    });
    return () => sub.remove();
  }, []);

  const tryUnlock = async () => {
    if (await unlock()) setLocked(false);
  };
  return { locked: loaded && on && locked, tryUnlock };
}
