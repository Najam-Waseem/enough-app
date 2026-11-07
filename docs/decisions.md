# Decisions

Three states. Claude Code: don't change a Settled item without asking. Treat Default as the plan until a check says otherwise. Open items need an answer from Najam or a test on the phone.

## Settled

- Single user, Android only, sideloaded APK. No accounts, server, sharing or leaderboards.
- Finite daily set: 10 quotes, one 1-minute read, one 5-minute read, up to 5 news items, up to 3 recall prompts. All adjustable in settings.
- The day ends on "That's enough for today". Close is the main action.
- Urge button: 10-second pause, three choices (read 1 minute, breathe, close), always skippable, every press logged to `urge_events`.
- Recall ladder is fixed: 1, 3, 7, 14, 30, 60, 120 days. Got = up one step, partly = hold, again = back to step 1. The review log is kept forever so FSRS can replace the ladder later.
- Forgiving streak: low bar, 2 freezes per week, "Welcome back", never a reset-to-zero screen.
- The planner is deterministic. A quote doesn't repeat within 14 days.
- Content rule: public-domain only. Translations published before 1931 whose translators died before 1976. Every quote has a checked locator.
- Palette "Paper and Moss", Newsreader + Inter. Values are in `ui/tokens.ts`.
- No infinite scroll, confetti, XP, red streak states, guilt copy, or analytics.

## Default (my recommendation, not confirmed by research)

- Storage: `expo-sqlite`. Confirm on a development build.
- Bundled books: reflowable text in a custom reader. Spike for 2 days on Meditations; fall back to a WebView EPUB renderer if it fails.
- Imported PDFs: `react-native-pdf` 7.0.5. Imported files only.
- Reminder: one inexact daily notification.
- Background news refresh: on app open when more than 12 hours stale. `expo-background-task` is a bonus.
- Recall volume: 3 a day, adjustable to 10.
- "One a day" reminder limit, and the streak numbers (2 freezes, low bar), are my own limits.
- Streak details (M2): weeks start Monday. A missed day uses a freeze silently. With no freeze left, the count holds and the next visit says "Welcome back". The count never goes down. Today is never a missed day.
- With fewer fresh quotes than the deck size, the deck is smaller rather than repeating a quote.
- Development builds let `unchecked` quotes into the deck with an "Unchecked" label so the loop can be tested. Release builds take `verified` only.

## Open

- [ ] Test every candidate RSS feed with curl from Najam's machine. None were reachable during research.
- [ ] Book IDs, translators and edition years for the 21 starter titles other than Meditations (Gutenberg #2680).
- [ ] Check Pakistan's current copyright term and each outlet's terms before showing news snippets.
- [ ] Error colour for the palette, with 4.5:1 contrast on both backgrounds.
- [ ] Whether to build a pause overlay on other apps (needs Accessibility or Usage Access permission; not researched).
- [x] Jest: `jest-expo@57.0.6` with Jest 29 runs the `core/` tests on SDK 57 (M2).
- [ ] MMKV, NativeWind/Reanimated/Moti, expo-speech, expo-local-authentication: not researched. Verify on a dev build before relying on them.
- [ ] Whether `expo-sqlite` and Zustand behave on SDK 57 with the New Architecture.
- [ ] Reminder reliability on Najam's phone brand (Xiaomi, Oppo and Vivo kill background apps).
