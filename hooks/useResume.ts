import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { router, type Href } from 'expo-router';
import { localDate } from '@/core/dates';
import { shouldRestart } from '@/core/resume';
import { useSession } from '@/store/session';

// When the app comes back after a break or on a new day: close whatever was open and show a fresh Today.
export function useResume() {
  const left = useRef<{ at: number; date: string } | null>(null);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') left.current = { at: Date.now(), date: localDate() };
      if (state !== 'active' || !left.current) return;
      const restart = shouldRestart(left.current.at, left.current.date, Date.now(), localDate());
      left.current = null;
      if (!restart) return;
      if (router.canDismiss()) router.dismissAll();
      router.replace('/today' as Href);
      useSession.setState((s) => ({ resumes: s.resumes + 1, swapped: false }));
    });
    return () => sub.remove();
  }, []);
}
