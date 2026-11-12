import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { addDays, localDate } from '@/core/dates';
import { NO_REPEAT_DAYS, planToday, type Plan } from '@/core/sessionPlanner';
import { deckQuotes, type Quote } from '@/data/repos/quotes';
import { allReads, type ReadSummary } from '@/data/repos/reads';
import { idsBetween, itemsOn } from '@/data/repos/sessions';
import { loadSettings } from '@/data/repos/settings';
import { dueCards, type CardRef } from '@/data/repos/srs';
import { minutesFor } from '@/core/readingSpeed';
import { editionFor } from '@/data/repos/news';
import { videoCandidatesNow, videoFor } from '@/data/repos/videos';
import { checkinDate, checkinFor, type CheckinKind } from '@/core/checkin';
import { checkinsOn } from '@/data/repos/checkins';
import { usePrefs } from '@/store/prefs';
import { useSession } from '@/store/session';

export type Step = { key: 'deck' | 'oneMin' | 'fiveMin' | 'recall' | 'news' | 'watch'; title: string; detail: string; done: boolean; href: string };
export type Today = { plan: Plan<Quote, ReadSummary, CardRef>; steps: Step[]; doneCount: number; allDone: boolean; checkin: CheckinKind | null };

// Recomputes the plan on every focus. The planner is deterministic, so this is stable all day.
export function useToday(): Today | null {
  const [today, setToday] = useState<Today | null>(null);
  const wpm = usePrefs((s) => s.prefs.wpm);
  const newsOn = usePrefs((s) => s.prefs.newsOn);
  const watchOn = usePrefs((s) => s.prefs.watchOn);
  const resumes = useSession((s) => s.resumes); // a fresh start after a break rebuilds for today's date

  useFocusEffect(
    useCallback(() => {
      let live = true;
      (async () => {
        const date = localDate();
        const [settings, quotes, recentQuoteIds, reads, seenReadIds, cards, items, news] = await Promise.all([
          loadSettings(),
          deckQuotes(),
          idsBetween('quote_shown', addDays(date, -NO_REPEAT_DAYS), date),
          allReads(),
          idsBetween('read_done', '0000-00-00', date),
          dueCards(date),
          itemsOn(date),
          newsOn ? editionFor(date) : Promise.resolve([]),
        ]);
        const plan = planToday<Quote, ReadSummary, CardRef>(date, settings, { quotes, recentQuoteIds, reads, seenReadIds, cards });
        const has = (kind: string, id: string) => items.some((i) => i.kind === kind && i.ref_id === id);

        const steps: Step[] = [];
        if (plan.quotes.length > 0)
          steps.push({ key: 'deck', title: 'Quote deck', detail: `${plan.quotes.length} cards`, done: has('deck_done', 'deck'), href: '/deck' });
        if (plan.oneMin)
          steps.push({ key: 'oneMin', title: 'Short read', detail: `${minutesFor(plan.oneMin.word_count, wpm)} min`, done: has('read_done', plan.oneMin.id), href: `/read/${plan.oneMin.id}` });
        if (plan.fiveMin)
          steps.push({ key: 'fiveMin', title: 'Long read', detail: `${minutesFor(plan.fiveMin.word_count, wpm)} min`, done: has('read_done', plan.fiveMin.id), href: `/read/${plan.fiveMin.id}` });
        // Rating moves a card's due date, so "done" is a logged marker, not "nothing is due".
        const recallDone = has('recall_done', 'recall');
        if (plan.recall.length > 0 || recallDone)
          steps.push({ key: 'recall', title: 'Recall', detail: `${plan.recall.length} due`, done: recallDone, href: '/recall' });

        if (news.length > 0)
          steps.push({ key: 'news', title: 'News', detail: `${news.length} items`, done: has('news_done', 'news'), href: '/news' });

        // One video: the one fixed for today, or, before the player has checked any, the chance of one.
        if (watchOn) {
          const fixed = await videoFor(plan.date);
          if (fixed) steps.push({ key: 'watch', title: 'Watch', detail: `${Math.round((fixed.seconds ?? 0) / 60)} min`, done: fixed.done, href: '/watch' });
          else if ((await videoCandidatesNow()).length > 0) steps.push({ key: 'watch', title: 'Watch', detail: 'About 15 min', done: false, href: '/watch' });
        }

        const doneCount = steps.filter((s) => s.done).length;
        // The check-in that fits the hour, if it is not written yet. Optional, so it is not a step.
        const now = new Date();
        const slot = checkinFor(now.getHours());
        const written = slot ? (await checkinsOn(checkinDate(now))).some((k) => k.kind === slot) : true;
        if (live) setToday({ plan, steps, doneCount, allDone: steps.length > 0 && doneCount === steps.length, checkin: written ? null : slot });
      })().catch((e) => console.error('Could not build today', e));
      return () => {
        live = false;
      };
    }, [wpm, newsOn, watchOn, resumes]),
  );

  return today;
}

// After finishing a step: the Done screen if it was the last one, otherwise back to Today.
export function afterStep(today: Today, key: Step['key']) {
  if (today.steps.every((s) => s.key === key || s.done)) router.replace('/done');
  else router.back();
}
