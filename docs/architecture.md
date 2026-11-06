# Enough architecture

Nov 6, 2026

Enough is a single-process, offline-first Expo app: screens read from one SQLite database on the phone, seeded from bundled content, and only the news edition ever touches the network.

## At a glance

```text
Screens (app/)  ->  UI state (Zustand)
      |
      v
core/  sessionPlanner, recallLadder, streak   (pure TypeScript)
      |
      v
data/  repos, migrations, seed, export        (only layer that touches SQLite)
      |
      v
SQLite + app files        (network: RSS pull only, v1.2)
```

Screens call four small services, the services read and write SQLite and a few app files, and the only thing that crosses the network is the RSS pull, which arrives in v1.2. Content reaches the phone through a build step on your computer, not from a server.

## Layers and modules

Each layer talks only to the one below it. Screens never touch SQLite directly, which keeps the daily cap and the recall rules in one place.

| Layer | Owns | Built with |
| --- | --- | --- |
| Screens | Layout, navigation, animation, accessibility. No business rules. | Expo Router, React Native, Reanimated |
| UI state | Which card you are on, theme, text size, whether the urge sheet is open | Zustand |
| Session planner | Picks today's quotes, reads and recall items, applies the caps, marks the day done | Plain TypeScript module |
| Recall scheduler | Moves a card up, holds or resets it after your rating. Writes every review to a log. | Plain TypeScript module |
| Reader engine | Renders a chapter, stores highlights with a chapter and offset anchor, remembers position | Custom text renderer |
| News edition (v1.2) | Compiles up to 5 items once a day from the stored feed items | Plain TypeScript module |
| Data access | One repository per table, migrations, JSON export | expo-sqlite, expo-file-system |
| Platform services | One local reminder, haptics, text-to-speech later, app lock later | expo-notifications, expo-haptics |

The session planner is deterministic: the same date and settings give the same set. That keeps the deck from becoming a "the next one might be great" loop and makes it easy to test.

## Data and storage

Two kinds of tables share one database. Content tables are seeded from bundled JSON on first launch and never edited by the app. State tables hold everything you create, and they are the only ones in the export.

| Table | Kind | Holds |
| --- | --- | --- |
| quotes | content | text up to 60 words, author, work, locator, translator, status, licence |
| books, chapters | content | title, translator, years, public-domain basis, source URL, chapter text path |
| reads | content | 1-minute or 5-minute body, word count, origin, who drafted it and whether a human edited it |
| prompts | content | journal, check-in and recall prompts |
| feeds, digest_items | mixed | feed URLs and caching headers, then fetched items (v1.2) |
| saved, highlights | state | what you kept, with a chapter and offset anchor for highlights |
| journal_entries, checkins | state | your writing, one line each for check-ins |
| sessions | state | date, minutes read, items done, completed. Drives the streak view. |
| urge_events | state | time, what you chose (read, breathe, close, skip), seconds paused |
| srs_cards, reviews | state | ladder step and due date per item, plus a permanent review log |
| reading_position, settings | state | resume points and your choices |

The review log is kept forever. If you later move to FSRS, it becomes a data migration instead of a restart.

## Content pipeline

Content is built on your computer and shipped inside the APK. Nothing is generated or fetched on the phone, apart from the news edition.

1. **Pick the source.** Standard Ebooks first, then Project Gutenberg, then Internet Archive scans only if no clean text exists. Use a translation published before 1931 whose translator died before 1976.
2. **Record the basis.** For each book store translator, edition year, source URL, a checksum and a one-line reason it is public domain.
3. **Convert.** Split into chapters, save as HTML or Markdown, and give every section a stable anchor.
4. **Mine quotes.** Pick sentences of 8 to 40 words, tag them by theme, and attach a locator checked against that exact translation. A quote without a checked locator does not ship.
5. **Write the reads.** Draft 1-minute (about 150 words by default) and 5-minute reads from public-domain text or your own outline, then edit by hand. Store who drafted it and whether a human reviewed it. Check every study you name against its abstract.
6. **Validate and bundle.** A script fails the build on a missing locator, missing licence, duplicate id or a read outside its word range, then writes the seed JSON.

Don't copy commercial book summaries, and don't paste text from Wikiquote. Use Wikiquote only to find where a line lives, then copy it from the book.

## Key decisions

Where the table says default, the research left a gap and the choice is my recommendation.

| Decision | Choice | Why | Fallback |
| --- | --- | --- | --- |
| Framework | Expo SDK 57 with development builds | You know JavaScript. Native modules such as widgets need a development build, not Expo Go. | Kotlin only for the widget module |
| Storage | expo-sqlite (default) | One relational store for content and state, ships with the SDK | Add a key-value store for settings if it gets awkward |
| Bundled books | Reflowable text in a custom reader (default) | Lets you change font and theme, anchor highlights and keep quote locators stable | WebView EPUB renderer if the spike fails |
| Imported PDFs | react-native-pdf 7.0.5 | Fixed layout, only for files you add yourself | react-native-better-pdf, which is very new |
| Recall | Fixed ladder 1, 3, 7, 14, 30, 60, 120 days | Simple, and fits the spacing research. Review log makes FSRS a later migration. | FSRS in v2 |
| Reminders | One inexact daily notification | Exact alarms are denied by default on Android 14 and later | In-app "due today" state |
| Background refresh | Refresh on app open when over 12 hours stale | Background tasks run at least 15 minutes apart and are not guaranteed | expo-background-task as a bonus |
| Widget | Jetpack Glance via a config plugin, in v2 | Expo's own widget work covers iOS only | react-native-android-widget, unverified |
| Auth and sync | None | Single user, no server | JSON export |

Expo SDK 57 shipped on 30 June 2026 with React Native 0.86. Whether SDK 58 is out has not been checked. The New Architecture is always on, so every library must support it.

## Offline behaviour, privacy and backup

- **Offline.** Every screen except a news refresh works with no connection. The offline message is plain: "You're offline. Everything you've saved is still here."
- **Privacy.** Journal, check-ins and urge logs stay in the app's private storage. No analytics, no crash reporting service, no network calls other than feed requests. An optional fingerprint or PIN lock arrives in v1.1.
- **Backup.** Settings has an Export button that writes one JSON file with everything in the state tables. Keep a copy in a cloud folder of your choice. Import restores it on a new phone. Android's own auto-backup behaviour was not researched, so don't rely on it.
- **Feed requests.** Send a descriptive User-Agent, cache with ETag and If-Modified-Since, and store only title, source, link, date and about 200 characters of the feed's own description.
- **Updates.** Reinstall the APK over the old one. Database migrations are numbered and run on launch.

## Open items to verify before building

- [ ] Run a curl check on every candidate RSS feed from your own machine. None were reachable during research.
- [ ] Look up the ebook ID, translator and edition year for the 21 starter titles other than Meditations (Gutenberg #2680).
- [ ] Spend two days testing the custom reader on one book: render, highlight anchoring, resume.
- [ ] Confirm `expo-sqlite` and Zustand on a development build, and check that each native library works with the New Architecture.
- [ ] Check Pakistan's current copyright term and each outlet's terms before showing news snippets.
- [ ] Test the reminder on your actual phone. Some brands kill background apps.
- [ ] Choose an error colour and check its contrast on both themes.
- [ ] Decide whether you want a pause overlay on other apps. It needs Accessibility or Usage Access permissions that were not researched.
