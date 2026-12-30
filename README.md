# Enough

**A feed that ends.** Enough is an Android app that replaces doom scrolling with a short, finite daily session. You get a quote deck, a one-minute read and a five-minute read, spaced recall of what you kept, an optional news edition of five items, and one 15 to 20 minute video. When the set is done, the day closes with "That's enough for today."

Nothing refreshes and there is no next item. The same date always gives the same set.

## Features

- **Today:** a deterministic daily session that always ends
- **Quote deck:** 201 verified quotes from public-domain books, each with a source locator
- **Reads:** 31 verbatim one-minute and five-minute excerpts, plus five bundled books in a custom reader
- **Spaced recall** of the quotes and passages you saved
- **"I want to scroll" button:** a pause, a breathing exercise, then a choice. Every press is logged so you can see your patterns
- **Check-in, journal and weekly review**
- **News edition:** five items, cached, and never a feed
- **Watch:** one video a day, with no autoplay and no next video
- **Library and Saved** tabs, a daily reminder, app lock, and a reduce-motion switch

No accounts, no server, no analytics. Everything lives in SQLite on the phone and works offline. The network is used only for the weekly quote refresh, the news fetch and the daily video.

## Stack

- Expo SDK 57 (React Native 0.86, React 19), TypeScript strict, New Architecture
- Expo Router, `expo-sqlite`, Zustand (UI state only)
- `expo-notifications` for one local reminder, `expo-local-authentication` for the lock
- Jest for the pure logic in `core/`

## Run it

Needs Node, the Android SDK and a phone or emulator. It uses development builds, not Expo Go.

```bash
npm install
npx expo run:android      # build and install a development build
npm test                  # unit tests for core/
npx tsc --noEmit          # type check
npm run validate:content  # check quotes, reads and books against the content spec
```

## Project layout

```
app/      Expo Router screens (no business rules)
core/     session planner, recall ladder, streak: pure TypeScript, unit tested
data/     SQLite, migrations, repositories, feeds
ui/       design tokens and components
content/  quotes, reads and bundled books
tools/    build-time scripts: ingest, validate, bundle
docs/     product spec, architecture, design and research
```

The product requirements, architecture and the research behind the design rules are in [`docs/`](docs/). The design system is in [`DESIGN.md`](DESIGN.md).
