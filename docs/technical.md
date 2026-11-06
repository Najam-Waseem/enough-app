# Enough technical document

Nov 6, 2026

This is the build guide for Enough: an Expo SDK 57 app in TypeScript, with SQLite storage and a deterministic daily session, written so you can start coding from it. Items marked unverified were not confirmed during research.

## Setup and build

You need Node.js, Git, and an Android phone with USB debugging on. For a local build you also need Android Studio and its SDK. The local-build prerequisites and the Windows path were not verified, so treat the second route below as unconfirmed.

```bash
# 1. create the project (Expo SDK 57, TypeScript, Expo Router template)
npx create-expo-app@latest enough
cd enough

# 2. add the libraries you will use first
npx expo install expo-sqlite expo-file-system expo-notifications expo-haptics
npm install zustand

# 3. build and run a development build on your phone (not Expo Go)
npx expo run:android
```

**APK for daily use.** Add a profile to `eas.json` with `"buildType": "apk"`, run an EAS build, download the file and install it with `adb install`. Or build locally with `eas build --local` (unverified).

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    }
  }
}
```

```bash
eas build -p android --profile preview
adb install enough.apk
```

Target API 36. Edge-to-edge is mandatory there and predictive back is on by default, so test the back gesture on every screen. Use `expo@57.0.17` or later: earlier SDK 57 builds had a development startup bug, and `57.0.9` or later is needed with Reanimated.

## Project structure

Screens stay thin. Rules live in `core/`, and only `data/` talks to SQLite.

```text
enough/
  app/                     Expo Router routes (screens only)
    (tabs)/today.tsx
    (tabs)/library.tsx
    (tabs)/saved.tsx
    (tabs)/settings.tsx
    deck.tsx  read/[id].tsx  recall.tsx  urge.tsx
    breathe.tsx  journal.tsx  done.tsx  onboarding.tsx
  core/                    business rules, no UI, easy to test
    sessionPlanner.ts      builds today's set and applies caps
    recallLadder.ts        step changes and due dates
    streak.ts              low-bar streak with freezes
  data/
    db.ts                  open database, run migrations
    migrations/0001_init.sql
    repos/                 quotes, reads, saved, reviews, urge, sessions
    seed.ts                load bundled JSON on first launch
    exportImport.ts        JSON backup
  ui/
    tokens.ts              colour, type, spacing, radius, motion
    components/            QuoteCard, ProgressRing, BreathCircle, Button
  store/                   Zustand: UI state only
  content/                 generated seed JSON and chapter files (git-tracked)
  tools/                   build-time scripts: ingest, validate, bundle
```

## Database schema

This is migration `0001_init.sql`. Content tables are seeded and read-only. State tables are yours and are what the export writes.

```sql
-- content (seeded)
CREATE TABLE quotes (
  id TEXT PRIMARY KEY, text TEXT NOT NULL, author TEXT NOT NULL,
  work_id TEXT, locator TEXT NOT NULL, translator TEXT,
  edition_year INTEGER, categories TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('unchecked','verified','paraphrase','disputed','misattributed')),
  verified_against TEXT NOT NULL, license TEXT NOT NULL
);
CREATE TABLE books (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, author TEXT NOT NULL,
  translator TEXT, original_pub_year INTEGER, translation_year INTEGER,
  pd_basis TEXT NOT NULL, source_site TEXT NOT NULL, source_url TEXT NOT NULL,
  sha256 TEXT, categories TEXT
);
CREATE TABLE chapters (
  id TEXT PRIMARY KEY, book_id TEXT NOT NULL REFERENCES books(id),
  ord INTEGER NOT NULL, title TEXT, word_count INTEGER, body_path TEXT NOT NULL
);
CREATE TABLE reads (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, duration_min INTEGER NOT NULL,
  word_count INTEGER NOT NULL, body_md TEXT NOT NULL, source_work_id TEXT,
  origin TEXT NOT NULL, drafted_by TEXT, human_reviewed INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE prompts (id TEXT PRIMARY KEY, kind TEXT NOT NULL, text TEXT NOT NULL);

-- your data
CREATE TABLE saved (id INTEGER PRIMARY KEY, ref_type TEXT NOT NULL, ref_id TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE highlights (id INTEGER PRIMARY KEY, ref_type TEXT NOT NULL, ref_id TEXT NOT NULL, anchor TEXT NOT NULL, text TEXT NOT NULL, note TEXT, created_at INTEGER NOT NULL);
CREATE TABLE journal_entries (id INTEGER PRIMARY KEY, prompt_id TEXT, body TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE checkins (id INTEGER PRIMARY KEY, date TEXT NOT NULL, kind TEXT NOT NULL, text TEXT);
CREATE TABLE sessions (id INTEGER PRIMARY KEY, date TEXT NOT NULL UNIQUE, minutes_read REAL NOT NULL DEFAULT 0, items_done INTEGER NOT NULL DEFAULT 0, completed INTEGER NOT NULL DEFAULT 0);
CREATE TABLE urge_events (id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, choice TEXT NOT NULL, seconds_paused INTEGER NOT NULL);
CREATE TABLE srs_cards (id INTEGER PRIMARY KEY, ref_type TEXT NOT NULL, ref_id TEXT NOT NULL, step INTEGER NOT NULL DEFAULT 0, due TEXT NOT NULL, last_rating TEXT, retired INTEGER NOT NULL DEFAULT 0);
CREATE TABLE reviews (id INTEGER PRIMARY KEY, srs_card_id INTEGER NOT NULL REFERENCES srs_cards(id), ts INTEGER NOT NULL, rating TEXT NOT NULL, recall_text TEXT);
CREATE TABLE reading_position (book_id TEXT PRIMARY KEY, chapter_id TEXT, position TEXT, updated_at INTEGER NOT NULL);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE INDEX idx_srs_due ON srs_cards(due) WHERE retired = 0;
CREATE INDEX idx_urge_ts ON urge_events(ts);
```

The `feeds` and `digest_items` tables arrive with migration `0002` in v1.2.

## Core logic

**Recall ladder.** Rating moves a card along 1, 3, 7, 14, 30, 60 and 120 days. Got it moves up one step, partly holds, again returns to step 1.

```ts
export const LADDER_DAYS = [1, 3, 7, 14, 30, 60, 120];
export type Rating = 'got' | 'partly' | 'again';

export function nextStep(step: number, rating: Rating): number {
  if (rating === 'got') return Math.min(step + 1, LADDER_DAYS.length - 1);
  if (rating === 'again') return 0;
  return step; // partly
}

export function nextDue(from: Date, step: number): string {
  const d = new Date(from);
  d.setDate(d.getDate() + LADDER_DAYS[step]);
  return d.toISOString().slice(0, 10);
}
```

**Session planner.** The same date and settings always give the same set, so the deck can't turn into a slot machine. A seeded shuffle picks quotes, and a quote doesn't repeat within 14 days.

```ts
export function planToday(date: string, s: Settings, db: Repos): Plan {
  const rng = seeded(date);                       // same date, same order
  const recent = db.sessions.quoteIdsSince(addDays(date, -14));
  const quotes = pickQuotes(db.quotes.all(), recent, rng, s.deckSize);   // default 10
  const oneMin = db.reads.nextUnseen(1, rng);
  const fiveMin = db.reads.nextUnseen(5, rng);
  const recall = db.srs.due(date, s.recallCap);  // default 3, max 10
  const news = s.newsOn ? db.digest.todays(5) : [];
  return { date, quotes, oneMin, fiveMin, recall, news };
}
```

**Streak.** The daily bar is low: finishing any one of the deck, a read or a recall set counts. Two automatic freezes are available per week. A missed day with no freeze shows "Welcome back" and the count carries on from the last completed day instead of going to zero. The research found no independent trial on streak designs, so treat these numbers as defaults and adjust after a few weeks.

**Urge sheet.** A 10-second pause with a visible countdown, then three choices. Skipping is always possible, and every press writes one `urge_events` row with `choice` and `seconds_paused`.

## Routes and screens

| Route | Screen | Reads from | Writes to |
| --- | --- | --- | --- |
| `/onboarding` | 3 screens: purpose, daily amount and reminder, theme and text size | settings | settings |
| `/(tabs)/today` | Daily plan, progress ring, urge button | sessions, srs_cards | none |
| `/deck` | Quote cards, hard stop at N | quotes | saved, sessions |
| `/read/[id]` | 1-minute or 5-minute read player | reads | highlights, sessions |
| `/recall` | Write, reveal, rate | srs_cards, reads, quotes | reviews, srs_cards |
| `/urge` | 10-second pause and three choices | settings | urge_events |
| `/breathe` | 1, 3 or 5 minute breathing | settings | sessions |
| `/journal` | One prompt, free text | prompts | journal_entries |
| `/done` | End-of-day screen | sessions | none |
| `/(tabs)/library` | Books and imported PDFs (v1.1) | books | none |
| `/book/[id]` | Reader, chrome hides on tap (v1.1) | chapters | highlights, reading_position |
| `/(tabs)/saved` | Saved quotes, highlights, journal, search (v1.1) | saved, highlights, journal_entries | none |
| `/(tabs)/settings` | Amounts, reminder, theme, export, sources and licences | settings | settings |
| `/news` | Five-item edition with a finish line (v1.2) | digest_items | digest_items |

Bottom navigation has four tabs with labels always visible: Today, Library, Saved, Settings. It hides inside the reader.

## Libraries and pitfalls

| Library | Use | Pitfall |
| --- | --- | --- |
| Expo SDK 57 (React Native 0.86, React 19.2) | Framework | New Architecture is always on, so check each native library. Expo Go can't run native modules. |
| expo-router | Navigation | No longer depends on react-navigation as of SDK 56 |
| expo-sqlite | Storage | Added ArrayBuffer support in SDK 56 |
| expo-file-system | Export and imported files | `copy()` and `move()` became async in SDK 56 |
| react-native-pdf 7.0.5 | Imported PDFs only | 383 open issues and native crashes in `libpdfium` reported. Test open and close cycles early. |
| expo-notifications | One daily reminder | Use an inexact trigger. Test on a development build. The `notification` field in app.json was removed in SDK 55. |
| expo-background-task | Bonus news refresh | 15-minute minimum, not guaranteed. `expo-background-fetch` is deprecated. |
| react-native-safe-area-context | Edge-to-edge layout | `SafeAreaView` is deprecated from RN 0.81 |
| Jetpack Glance via config plugin | Widget, v2 | Needs an explicit redraw call. `updatePeriodMillis` has a 30-minute floor and is unreliable in Doze. Single-source guidance. |
| fast-xml-parser | RSS parsing (unverified) | Avoid `react-native-rss-parser`, which looks stale |
| expo-audio, expo-video | Only if you add audio | `expo-av` was removed in SDK 55 |

Not researched, so check them on a development build before relying on them: expo-speech, expo-local-authentication, expo-haptics, Reanimated or Moti, MMKV, NativeWind, Jest and Maestro.

## Build order and testing

Build in this order. Each step ends with something you can use on your phone.

1. **Week-one checks.** Run a development build, open and close a PDF, schedule a test notification, open a SQLite database. This finds New Architecture problems before you build on them.
2. **Skeleton.** Tokens, theme, four tabs, migrations, seed loader with ten placeholder quotes.
3. **Daily loop.** Today, deck with hard stop, one read, done screen. Start using it yourself.
4. **Urge sheet and breathing.** Log every press.
5. **Recall and saving.** Ladder, review log, highlights, journal prompt.
6. **Content.** Aim for about 200 verified quotes and 30 reads, mined from Meditations, the Enchiridion and Walden first.
7. **Reader spike, two days, on Meditations.** Confirm render, highlight anchors and resume before committing. Then the library (v1.1).
8. **Feed check, then news edition (v1.2).** Only after the curl probe passes.
9. **Weekly review and urge-event review** after three weeks of use.

**Tests.** Unit-test `core/` with Jest (unverified, not researched): the ladder, the planner's determinism and the streak freeze rules. Test the seed validator against deliberately broken JSON. Everything UI-side is checked by hand on your phone at 100%, 130% and 200% font scale, with TalkBack on, and with reduce motion enabled.

**Release checklist.** Back-gesture works on every screen. Reminder fires on your phone. Export file opens and imports. Airplane mode shows the offline message and nothing else breaks. No red used for streak or progress states.
