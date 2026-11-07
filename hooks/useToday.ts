import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { addDays, localDate } from '@/core/dates';
import { DEFAULT_SETTINGS, NO_REPEAT_DAYS, planToday, type Plan } from '@/core/sessionPlanner';
import { deckQuotes, type Quote } from '@/data/repos/quotes';
import { allReads, type Read } from '@/data/repos/reads';
import { idsBetween, itemsOn } from '@/data/repos/sessions';

export type Step = { key: 'deck' | 'oneMin' | 'fiveMin'; title: string; detail: string; done: boolean; href: string };
export type Today = { plan: Plan<Quote, Read, never>; steps: Step[]; doneCount: number; allDone: boolean };

// Recomputes the plan on every focus. The planner is deterministic, so this is stable all day.
export function useToday(): Today | null {
  const [today, setToday] = useState<Today | null>(null);

  useFocusEffect(
    useCallback(() => {
      let live = true;
      (async () => {
        const date = localDate();
        const [quotes, recentQuoteIds, reads, seenReadIds, items] = await Promise.all([
          deckQuotes(),
          idsBetween('quote_shown', addDays(date, -NO_REPEAT_DAYS), date),
          allReads(),
          idsBetween('read_done', '0000-00-00', date),
          itemsOn(date),
        ]);
        // shortcut: no recall cards until M5 writes srs_cards; settings table arrives with the Settings screen.
        const plan = planToday<Quote, Read, never>(date, DEFAULT_SETTINGS, { quotes, recentQuoteIds, reads, seenReadIds, cards: [] });
        const has = (kind: string, id: string) => items.some((i) => i.kind === kind && i.ref_id === id);

        const steps: Step[] = [];
        if (plan.quotes.length > 0)
          steps.push({ key: 'deck', title: 'Quote deck', detail: `${plan.quotes.length} cards`, done: has('deck_done', 'deck'), href: '/deck' });
        if (plan.oneMin)
          steps.push({ key: 'oneMin', title: 'One-minute read', detail: '1 min', done: has('read_done', plan.oneMin.id), href: `/read/${plan.oneMin.id}` });
        if (plan.fiveMin)
          steps.push({ key: 'fiveMin', title: 'Five-minute read', detail: '5 min', done: has('read_done', plan.fiveMin.id), href: `/read/${plan.fiveMin.id}` });

        const doneCount = steps.filter((s) => s.done).length;
        if (live) setToday({ plan, steps, doneCount, allDone: steps.length > 0 && doneCount === steps.length });
      })().catch((e) => console.error('Could not build today', e));
      return () => {
        live = false;
      };
    }, []),
  );

  return today;
}
