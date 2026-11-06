# Tasks

One milestone per Claude Code session. Plan first, build, check the "Done when" list, commit, `/clear`.

## M0. Week-one checks
Dev build runs on the phone. A test PDF opens and closes. A test notification fires. SQLite opens. Note any New Architecture problems in `docs/decisions.md`.
Done when: all four work on the phone, or the failure is written down.

## M1. Skeleton
Create the Expo project, `ui/tokens.ts`, light and dark theme, four tabs (Today, Library, Saved, Settings), migration 0001, seed loader with the ten starter quotes.
Done when: app launches, tabs switch, theme follows the system, quotes are in SQLite after first launch, `npx tsc --noEmit` passes.

## M2. Core logic and tests
`core/recallLadder.ts`, `core/sessionPlanner.ts`, `core/streak.ts` with Jest tests.
Done when: same date and settings give the same plan, no quote repeats within 14 days, ladder and freeze rules pass tests.

## M3. Daily loop
Today screen with ring, deck with hard stop, one read player, done screen.
Done when: a full session runs end to end and the done screen's Close button exits the app. No way to scroll past the cap.

## M4. Urge sheet and breathing
10-second pause, three choices, skip, every press logged. Breathing screen at 1, 3 and 5 minutes with a reduced-motion version.
Done when: `urge_events` gets a row for every press including skip.

## M5. Recall and saving
Save quotes, highlights in reads, recall screen (write, reveal, rate), review log, journal prompt.
Done when: a rated card moves on the ladder and a `reviews` row is written.

## M6. Content
Validator, 200 verified quotes, 30 reads. Mine Meditations, Enchiridion and Walden first.
Done when: `npm run validate:content` passes with no `unchecked` items.

## M7. Reader spike (2 days)
Custom reader on Meditations: render, highlight anchoring, resume. Decide reflow vs WebView EPUB.
Done when: the decision is written in `docs/decisions.md`.

## M8. v1.1
Library, search, weekly review, reading-speed calibration, JSON export and import, app lock, swap prompt.

## M9. v1.2
Only after the curl check passes. Feed table, fetcher, five-item news edition with finish line.

## Later (v2)
Widget, text-to-speech, FSRS, pause overlay.
