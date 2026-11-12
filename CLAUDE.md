# Enough

Enough is a personal Android app for one user (Najam), installed as a sideloaded APK. It replaces doom scrolling with a short, finite daily session: a quote deck, a 1-minute and a 5-minute read, spaced recall, an urge button, and (later) one capped news edition. The day ends with a "That's enough for today" screen. "Enough" is a working title.

There are no accounts, no server, no sharing and no leaderboards. Everything runs on the phone and works offline. The network is used for the quote-library refresh, the news fetch and the daily video (channel feeds, then YouTube's own player when you watch). All of them cache locally.

## Where to look

Read the doc that matches the task. Don't read all of them every time.

- `docs/prd.md`: what to build, requirement IDs (R1 to R23), phases.
- `docs/architecture.md`: layers, data and storage, content pipeline, decisions.
- `docs/technical.md`: setup, folder structure, SQL schema, core logic code, routes, libraries.
- `docs/tasks.md`: the milestone list. Work on ONE milestone per session.
- `docs/content-spec.md`: JSON shapes and validation rules for quotes, reads and books.
- `docs/decisions.md`: what is settled, what is a default, what is still open.
- `docs/design/`: wireframes and UI screens. `ui/tokens.ts` is the source of truth for colour, type, spacing and motion.
- `docs/research-report.md`: the evidence behind the design rules, with sources.

## Stack

- Expo SDK 57 (React Native 0.86, React 19.2), TypeScript in strict mode.
- Expo Router for navigation, `expo-sqlite` for storage, Zustand for UI state only.
- `expo-notifications` for one local daily reminder.
- Development builds, not Expo Go. The New Architecture is always on, so check each native library supports it.
- Imported PDFs only: `react-native-pdf` 7.0.5. Bundled books use a custom text reader.

## Commands

These are the planned commands. Some don't exist until their milestone. If one is missing, say so. Don't invent it.

- `npx expo run:android`: build and run a development build on the phone.
- `npx tsc --noEmit`: type check. Run it after every change.
- `npm test`: Jest unit tests for `core/` (set up in milestone 2).
- `npm run validate:content`: content validator (milestone 6).

## Structure

```text
app/        Expo Router screens only, no business rules
core/       sessionPlanner, recallLadder, streak. Pure TypeScript, unit tested
data/       db.ts, migrations/, repos/, seed.ts, exportImport.ts. Only this folder touches SQLite
ui/         tokens.ts and components
store/      Zustand, UI state only
content/    seed JSON and chapter files
tools/      build-time scripts: ingest, validate, bundle
docs/       the specs
```

## Rules

- Business rules live in `core/`. Screens call `core/` and `data/`, never SQLite directly.
- Take every colour, size, radius and duration from `ui/tokens.ts`. No hard-coded hex values in screens.
- Text uses `sp`. Touch targets are at least 48 dp. Respect the system reduce-motion setting. Give cards and the ring TalkBack labels.
- The daily session is deterministic: the same date and settings give the same set.
- Log every urge press to `urge_events` with the choice and seconds paused.
- Database changes go in a new numbered migration. Never edit a migration that has already run.
- Keep the review log forever. Never delete rows from `reviews`.
- No network calls except the quote-library refresh (`data/quoteFeed.ts`), the news fetcher (`data/newsFeed.ts`) and the video fetcher (`data/videoFeed.ts`), plus YouTube's player on the Watch page. Cache everything in SQLite so the app works offline.
- One video a day, 15 to 20 minutes, no autoplay and no next video. Never a list of videos to browse.

## Never

- Infinite scroll, "load more", autoplay, endless related items, or pull-to-refresh on the news edition or the Watch page.
- Confetti, coins, XP, levels, completion sounds, or red for streak and progress states.
- A reset-to-zero streak screen, countdown timers on streaks, guilt copy, or notification re-nags.
- Accounts, login, analytics, crash-reporting services, or any server for user data.
- Commercial book summaries, or text copied from Wikiquote. Never label a quote verified without a checked locator. Feed quotes show as Unverified.
- Invented quotes, citations, study names or library versions. If you don't know, write a TODO and add it to the open items in `docs/decisions.md`.
- Changing a settled decision in `docs/decisions.md` without asking first.

## Writing style

UI copy and docs are plain and direct: second person, present tense, short sentences, no exclamation marks, no "Oops", no therapeutic claims. Examples: "That's enough for today.", "Welcome back.", "You're offline. Everything you've saved is still here."

## How to work

- For each milestone, write a short plan first and wait for approval. Keep changes small.
- Check your work before saying it's done: type check, tests, and the milestone's "Done when" list in `docs/tasks.md`.
- Say plainly what you verified and what you could not (for example, anything that needs the real phone).
- Items marked Unverified or Default in the docs are not confirmed. Check them on a development build, or in the library's own docs, before relying on them. Don't fill gaps from memory.
- Commit at the end of each milestone with a clear message.
