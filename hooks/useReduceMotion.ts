import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { usePrefs } from '@/store/prefs';

// True when the phone's "Remove animations" setting is on, or when you chose "Reduce motion" in Enough's Settings.
// The in-app switch exists because Android does not always pass its own setting on to apps.
export function useReduceMotion(): boolean {
  const [system, setSystem] = useState(false);
  const chosen = usePrefs((s) => s.prefs.reduceMotion);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setSystem).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystem);
    return () => sub.remove();
  }, []);
  return system || chosen;
}
