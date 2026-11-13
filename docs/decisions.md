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
- Content tiers (changed by Najam, 8 Nov 2026). Verified: public domain, translations published before 1931 whose translators died before 1976, with a checked locator. Modern: short quotes from living people, each with a primary source, labelled. Feed: quotes from a public feed, shown as Unverified. Nothing is called verified without a checked locator, and no locator is ever invented.
- Network (changed by Najam, 8 Nov 2026): the app may use the internet. The quote library refreshes from a public feed at most once a week and is cached in SQLite, so the app works offline and the day's set stays stable. The news fetcher stays in v1.2.
- Attributed tier (Najam, 8 Nov 2026): well-known lines credited to founders, athletes and others, written from memory with no source checked, are allowed as long as they show as Unverified. 27 added in content/quotes.attributed.json. The deck takes about half its cards from the hand-picked tier (verified, attributed and the Stoic seeds) and the rest from the feed.
- Palette "Sunset" (changed by Najam, 12 Nov 2026: Paper and Moss felt old-school, then Daylight's violet was rejected): orange only for what you act on (#C2410C light, #FF8A4C dark) on calm neutral grounds, and Today's top card in a soft tint of the time of day (pale gold morning, pale teal afternoon, pale sunset evening, navy night once the set is done; deep versions in dark mode). A full-screen bright orange was tried and rejected as too bright, after Dribbble's colour guide: easy on the eye, bold colour reserved for functions. Bricolage Grotesque for headings and quotes, Figtree for the interface, Newsreader only as the reading serif. Ionicons. Logo: the sun at the horizon, gold over sunset orange on navy. Inspired by Headspace/Calm and Duolingo/Strava, per Najam. Values are in `ui/tokens.ts`.
- No infinite scroll, confetti, XP, red streak states, guilt copy, or analytics.

- Daily video (Najam, 12 Nov 2026): one video a day as a Watch row on Today, 15 to 20 minutes (14 to 21 accepted), picked like the news and never repeated. A third network use, approved by Najam: YouTube channel feeds and YouTube's own player. No account and no API key. Ten channels (Daily Stoic, Einzelgänger, Pursuit of Wonder, Academy of Ideas, The School of Life, Kings and Generals, Yaqeen Institute, Sisyphus 55, Better Ideas, Ali Abdaal), ids checked with curl. The feeds carry no length, so the player measures it before anything plays and the app skips videos that do not fit. Titles naming the app's figures come first. Off until turned on in Settings.

- Character and 3D (Najam, 13 Nov 2026, after the UI/UX research advised against a mascot): one character, the sun from the logo, on Today, the urge pause (it is the breathing circle) and Done. Its face follows the time of day (waking, bright, sleepy, asleep when the day is done) and never reacts to what you did: no praise, no nagging, no rewards. It is shaded as a sphere and bobs and blinks gently. 3D is kept small: step rows tip back under the thumb and quote cards turn over in 3D. Everything holds still with reduce motion. Drawn with react-native-svg; no new library. Scroll bars hidden on every scrolling screen.

- Reduce motion and random page (13 Nov 2026): Settings has its own Reduce motion switch, on top of the phone's Remove animations setting (the research found Android does not always pass that on). The Library has "Open a random page": a random chapter of a random book at a random paragraph, which never moves your saved place.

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
- Unchecked feed quotes are in the deck in every build, labelled "Unverified". Disputed and misattributed quotes never are.

- Late-night swap (11 Nov 2026): off unless you choose 21:00, 22:00 or 23:00. From then until 5:00, launching the app opens the one-minute read if it is not done yet. It fires once per launch and again each time the app starts fresh after a break.
- Search (11 Nov 2026): on the Saved tab, across every showable quote (wording or author), your highlights and your journal. Ten results per group, no load more.

- App lock (11 Nov 2026): off by default. Uses the phone’s fingerprint with its own PIN, pattern or password as the fallback; Enough stores no PIN. Locks at launch and after 30 seconds away. Not in backups, so a restore never locks you out.
- Reading speed (11 Nov 2026): 200 words a minute until you time the one-minute Meditations passage in Settings; the result (100 to 450) sets read and chapter times.

- News edition (Najam, 11 Nov 2026): off until you turn it on. Eight feeds (MIT Technology Review, Ars Technica, Hacker News 100+, Import AI; Dawn, Business Recorder, BBC Business, Guardian Economics). Up to 3 AI and 2 economy items a day, sources taken in turn, items from the last 48 hours, never repeated. Each shows headline, source, date and the feed's own description cut to about 200 characters (Najam chose snippets before the outlets' terms were read), and links out. Fetched on app open at most every 12 hours with ETag and If-Modified-Since. Parsed by a small RSS reader in core/news.ts instead of fast-xml-parser (its current release was days old and adds six packages).

- Coming back (Najam, 11 Nov 2026): after 10 minutes away, or on a new day, the app closes what was open and starts on a fresh Today for the current date. Shorter trips (the fingerprint prompt, a quick switch) keep your place. Books and reads keep their saved position either way.

- Highlights and your place (12 Nov 2026): tap one sentence to highlight it (anchor p<k>s<i>, or c<ch>p<k>s<i> in a book); TalkBack highlights the whole paragraph through an action. Older whole-paragraph highlights still show. A place in a book is saved as the paragraph at the top and how far into it (p<k>:<fraction>), so it survives a change of text size or font; older pixel offsets still restore. Not yet checked on the phone. Sentence taps are text, not 48 dp targets; the paragraph action is the accessible way in.

## Open

- [x] Reader (M7). Checked on the Pixel 7, 11 Nov 2026: Walden reopened on the same lines after going back and after the app was closed. Decision, 11 Nov 2026: keep the custom reflowable reader for bundled books; the WebView EPUB fallback is not needed. Your place is saved as the chapter plus how far down it you scrolled, so changing the reading text size moves you a little; good enough for now, character anchors would fix it. Earlier notes: a reflowable reader for Meditations, Walden, Narrative of Frederick Douglass, the Enchiridion and Lincoln's Second Inaugural, with chapters, text size from Settings and your place saved. Highlights in books (11 Nov 2026): a whole paragraph, anchored as c<chapter>p<paragraph>, shown on Saved and added to recall like a highlight in a read; part-paragraph highlights would need character anchors. Still to do: The WebView EPUB fallback is not needed unless resume proves unreliable.
- [ ] Reads: 30 excerpts (19 one-minute, 11 five-minute) cut word for word from Project Gutenberg texts by `tools/make-reads.mjs`, plus one original one-minute read. All are `human_reviewed: false` until Najam reads them. The content spec prefers Standard Ebooks; Gutenberg was used because it could be fetched. Dates of the translations are not in the Gutenberg text and are not recorded.
- [ ] Modern tier has 18 quotes (Rowling, Winfrey, Gates, Zuckerberg from Harvard transcripts; Hamilton and Ronaldo from news reports). Still to add, each with a source I can read: David Goggins (no readable primary text found yet), Steve Jobs (Stanford transcript refuses automated reads), Jeff Bezos (Princeton transcript refuses automated reads), Warren Buffett letters, tech founders, more athletes. Stoic seeds: all 10 verified against Project Gutenberg texts (Marcus Aurelius and Epictetus in Long and Higginson, Seneca in Stewart, Socrates in Jowett, Thoreau, Emerson). Seneca q008 was removed on 11 Nov 2026 (migration 0005) because the Letters are not on Gutenberg in a translation I could use; a copy you saved or have a recall card for stays, labelled Unverified. The old wording of several seeds was a modern paraphrase, so each now follows the book. 14 more checked historical quotes are in content/quotes.historical.json (Epictetus, Al-Ghazali, Sa'di, Hafiz, Lincoln, Douglass, Franklin), plus 159 more (h101 to h259, 11 Nov 2026, now also from the Discourses of Epictetus, Seneca On Benefits and the Analects of Confucius) chosen from the cached books and written by `tools/make-quotes.mjs`, which checks each line is verbatim and takes the locator from the book's own headings. The validator now matches every Gutenberg-sourced quote against the cached text offline (183 quotes). Total checked: 201 of the 200 that M6 asks for. The attributed tier is counted, not warned about, under the 8 Nov decision that it ships as Unverified. Still to add: verified Rumi, Ibn Khaldun and Ibn Battuta. Project Gutenberg has none of them in a usable translation (the Rumi texts are mostly commentary). Needs another public-domain source, such as the Internet Archive, or text you paste in.
- [x] Second quote source (12 Nov 2026): ZenQuotes API (zenquotes.io/api/quotes, 50 quotes, no key; free use asks for attribution with a link and at most 5 requests per 30 seconds, read on its home page that day). Fetched weekly alongside DummyJSON; either one alone still adds quotes. The credit is a link under Quote library in Settings. Both feeds show as Unverified.
- [ ] Feed quotes are unchecked. Rumi and the Companions are among the most misattributed names online. They show as Unverified.
- [x] Feed check, 11 Nov 2026, curl from Najam's PC with an honest user agent (EnoughNewsCheck/1.0). Working RSS or Atom with items: news.ycombinator.com/rss, hnrss.org/frontpage?points=100, technologyreview.com/feed/, feeds.arstechnica.com/arstechnica/index, huggingface.co/blog/feed.xml, importai.substack.com/feed, openai.com/news/rss.xml, dawn.com/feeds/business, brecorder.com/feeds/latest-news, tribune.com.pk/feed/business, feeds.bbci.co.uk/news/business/rss.xml, theguardian.com/business/economics/rss, theguardian.com/technology/artificialintelligenceai/rss, feeds.npr.org/1006/rss.xml. Failed: profit.pakistantoday.com.pk/feed/ (404), imf.org/en/Blogs/rss (403), blogs.worldbank.org/en/rss.xml (404). Outlet terms not yet read.
- [ ] Book IDs, translators and edition years for the 21 starter titles other than Meditations (Gutenberg #2680).
- [ ] Check Pakistan's current copyright term and each outlet's terms before showing news snippets.
- [ ] Error colour for the palette, with 4.5:1 contrast on both backgrounds.
- [ ] Whether to build a pause overlay on other apps (needs Accessibility or Usage Access permission; not researched).
- [x] Jest: `jest-expo@57.0.6` with Jest 29 runs the `core/` tests on SDK 57 (M2).
- [ ] MMKV, NativeWind/Reanimated/Moti, expo-speech: not researched. (expo-local-authentication 57.0.3 is in use for the app lock, an Expo module so it runs on the New Architecture; it built on 11 Nov 2026, the prompt itself is checked on the phone.) Verify on a dev build before relying on them.
- [ ] Whether `expo-sqlite` and Zustand behave on SDK 57 with the New Architecture.
- [ ] Reminder reliability on Najam's phone brand (Xiaomi, Oppo and Vivo kill background apps).
