# Build a reading app that ends

Build this as a finite daily loop, not a library with a feed. The notes support one core design: a Today screen with a hard-capped set of items (10 quote cards, one 1-minute read, one 5-minute read, at most 5 news items), an explicit "That's enough for today" end state, and an in-app urge button that adds a short pause before the user chooses what to do. The best-supported mechanisms are friction at the moment of opening, spaced retrieval, and forgiving habit tracking. Weaker or contested ideas, namely the Zeigarnik effect, "21 or 66 days" habit rules, loss-framed streaks and variable rewards, should stay out of the product. The recommended stack is Expo SDK 57 (React Native 0.86, New Architecture only) in development builds, `expo-sqlite` for storage, `react-native-pdf` 7.0.5 for imported PDFs, and a custom in-app reader for the public-domain library. The two decisions the notes leave open are storage and EPUB versus PDF, and this report gives defaults for both. The largest risk is content, not code: the notes verified none of the RSS feeds and only two book sources, every quote needs a checked locator, and the short reads must be written or heavily edited by hand. Throughout, claims are tagged **[Supported]** (a cited source, with its limits stated), **[Inference]** (the notes' reasoning or mine), **[Unverified]** (named in the notes but not checked), or **[Default]** (a recommendation I made to fill a gap).

## Scope: ship the daily loop first, add the library and widget after

The comparable-app research gives three product principles. First, the problem competitors share is subscriptions and clutter, not features: Blinkist reviewers complain about cancellation friction, shallow content and AI-sounding writing ([Kimola](https://kimola.com/reports/unlock-insights-blinkist-app-feedback-analysis-report-app-store-us-148163)), Stoic bundles journal, mood, meditation, blocker and AI behind overlapping price tiers ([Headway Stoic review](https://makeheadway.com/blog/stoic-app-review/)), and Readwise Reader's many views and filters feel cluttered at first ([Asian Efficiency](https://www.asianefficiency.com/productivity/readwise-reader-review/)). A single-user offline app has no billing or accounts, so it avoids the first complaint by construction and should avoid the second by keeping each screen to one job. Second, the app must own a boundary. The Ulm experience-sampling study found that people drift into feeds from other goals, a "feature tour" pattern, and that scrolling-only sessions made up 40-46% of sessions at every length ([Rixen et al.](https://www.uni-ulm.de/fileadmin/website_uni_ulm/iui.inst.100/1-hci/hci-paper/2023/4-TheLoopAndHowToBreakIT.pdf)). That points to a bounded surface with a visible end rather than any particular gesture. No trial of "you're done" screens exists, so this is **[Inference]**. Third, the app should pass Eyal's two-question test (does it improve my life, and do I use it myself) for every feature ([Designli](https://designli.co/blog/using-the-manipulation-matrix-for-ethical-behavioral-design)). The developer is the user, so the second question is satisfied by construction. The first still needs an honest check per feature, and it is the reason the news digest is capped and delayed.

The recommended release plan is below. The phasing is **[Default]**: the notes do not rank build order, and the cut follows two facts they do establish. Content is the bottleneck, and the library and news features depend on unverified sources.

| Phase | In scope | Why here |
|---|---|---|
| v1: the daily loop | Today screen; quote deck (default 10, adjustable 5-20); 1-minute and 5-minute reads; urge button with pause and breathing; save quotes and highlight inside reads; journal prompts; fixed-ladder spaced recall with review log; quiet streak and daily check-in; one optional daily reminder; local JSON export | Needs only content you author or mine from public-domain text, plus SQLite. Delivers the anti-doomscroll behaviour on day one. |
| v1.1: library | Public-domain books in the custom reader (theme, font size, resume, highlights); user-imported PDFs via `react-native-pdf` | Depends on the EPUB-versus-PDF spike below. The PDF viewer has an open-issue backlog and native crash reports. |
| v1.2: news digest | Capped AI and economy digest, one edition per day, headline plus feed snippet plus link-out | Depends on feed verification on the developer's own machine. Highest content-side doomscroll risk. |
| v2: native extras | Home-screen widget (Glance via config plugin); text-to-speech; FSRS; usage-stats view; a pause overlay for other apps | Each needs native code or special permissions the notes did not verify. |

The feature ideas below are ranked by value for this user. The comparable-app ranking is the notes' own judgment, weighted by how many independent sources support each item, and carries no measured retention data. I have added the extra ideas marked "added" as **[Inference]**.

| Rank | Feature | Support | Phase |
|---|---|---|---|
| 1 | Pause-then-choose with a one-tap path into a short read, always overridable | one sec and ScreenZen both do it; the success pattern is friction by default with an escape hatch ([Habit Doom](https://habitdoom.com/blog/opal-vs-screenzen-jomo-one-sec)) | v1 (in-app only) |
| 2 | Home-screen widget with the daily quote | Stoa, Stoic and Finch all ship one ([Stoa](https://apps.apple.com/us/app/daily-stoic-philosophy-stoa/id1446345567)); costs native Kotlin on Expo | v2 |
| 3 | Visible length on every item, 1 and 5 minute tiers | Length labeling is supported; the tiers are your design, since only Blinkist's ~15 minutes was confirmed | v1 |
| 4 | Daily resurfacing of 3-10 saved items | Readwise's morning batch of 5-10 older highlights ([Asian Efficiency](https://www.asianefficiency.com/productivity/readwise-reader-review/)) | v1 |
| 5 | Local export in open formats | Pocket's shutdown shows the risk of dependence on a service ([Mozilla](https://support.mozilla.org/kb/future-of-pocket)); the application to this app is an inference | v1 |
| 6 | Recall prompts from saved items | Headway has built-in spaced repetition; Blinkist users ask for quizzes | v1 |
| 7 | Morning intention, evening reflection | Strongest shared structure in the Stoic apps | v1 (optional) |
| 8 | Text-to-speech on any text | Stoa's main review complaint is no audio ([Stoa](https://apps.apple.com/us/app/daily-stoic-philosophy-stoa/id1446345567)); Android TTS availability was not researched | v2 |
| 9 | Search across quotes, highlights, journal (added) | Readwise searchable library; trivial in SQLite | v1.1 |
| 10 | Weekly review screen: days read, items recalled, urge events and what the user chose (added) | Self-monitoring may drive part of the benefit in the Hunt and one sec work (inference in the notes) | v1.1 |
| 11 | In-app reading-speed calibration (added) | See the word-count note in the content section | v1.1 |
| 12 | Pause overlay on other apps (added) | The mechanism with the strongest evidence, but needs Accessibility or Usage Access permissions the notes did not research | v2 |

## UX psychology: friction and spacing hold up, streak and cliffhanger folklore does not

The evidence is uneven, and the product rules should say so. The table gives each rule, its strength, and the caveat the designer must keep in mind. Strength labels are mine, applied to the notes' findings: **Strong** means replicated or meta-analytic, **Moderate** means a single RCT or a large observational study, **Weak** means practitioner or vendor material, and **Rejected** means the notes found a failed replication or null meta-analysis.

| Rule | Strength | Evidence and caveat |
|---|---|---|
| Space and test recall. Free recall first, feedback second | Strong | Distributed practice d = 0.85 and practice testing d = 0.74 in a ten-technique meta-analysis, with high heterogeneity and mostly short-term factual outcomes ([Donoghue & Hattie](https://www.frontiersin.org/articles/10.3389/feduc.2021.581216/full)). Free recall beat generating targets ([Karpicke & Zaromb](https://learninglab.psych.purdue.edu/downloads/2010/2010_Karpicke_Zaromb_JML.pdf)). Gains are for facts, not deep transfer, so the UI should not promise understanding. |
| First gaps of about 1, 3, then 7-14 days | Moderate | In 1,354 adults the best gap was a falling share of the retention interval: ~3 days for a 7-day test, ~12 days for 70 ([Cepeda et al.](https://www.evullab.org/pdf/CepedaVulRohrerWixtedPashler-PS-2008.pdf)). The expanding ladder is an extrapolation, not a tested schedule. |
| Add a short pause before the user acts on an urge | Moderate (observational) | In 1,039 one sec users, 33% of open attempts were dismissed after a default 6-second breathing pause (mean 7.82 s); attempts fell most in the first ~20 days and then levelled off. No control group, self-selected users, total screen time not measured ([Haliburton et al.](https://www.medien.ifi.lmu.de/pubdb/publications/pub/haliburton2024chi/haliburton2024chi.pdf)). The 57% usage cut on one sec's page is a vendor claim ([one sec](https://one-sec.app/max-planck-study)). |
| Use an urge-surfing frame, not a promise that the urge fades | Moderate (one RCT) | 123 smokers: urge ratings did not differ, but the urge-surfing group smoked significantly fewer cigarettes over 7 days ([Bowen & Marlatt](https://pubmed.ncbi.nlm.nih.gov/20025372/)). Smoking, students, brief follow-up. |
| Batch or limit reminders and let the user choose the time | Moderate (one RCT) | Batching three times a day cut inattention (d = -0.65) and stress, while switching notifications off raised anxiety and FOMO. 237 Android users on MTurk, India-based sample, two weeks ([Fitz et al.](https://static1.squarespace.com/static/57a40c19414fb54f51f8095f/t/614a55faa7b89e25f4e48ad1/1632261627146/2019+Fitz+Batching.pdf)). The study supports batching and control, not "one per day" specifically. |
| Cue-anchored plan: "When [cue], I will read [N minutes] instead of [app]" | Moderate, modest effect | The 2006 meta-analysis found d = 0.65. The 2024 synthesis of 642 tests found d = 0.36 overall and 0.27 for behaviour, with bias-corrected values as low as 0.15 ([summary](https://www.thebehavioralscientist.com/glossary/implementation-intentions)). Vague cues fail. |
| Make starting easy: open on Today, one primary button | Moderate (framework) | Fogg's model says behaviour needs motivation, ability and a prompt at the same moment ([behaviormodel.org](https://behaviormodel.org/)). Practitioner framework, not tested here. |
| Forgiving streaks: low daily bar, auto freezes, "welcome back" | Weak | Duolingo figures (a one-lesson bar kept 40%+ more users on a 7-day streak, two freezes brought 200,000 more daily returners) are company-reported and secondhand ([Mobbin](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs)). The consistent independent point is that one missed day did not materially disrupt habit formation in Lally et al. ([summary](https://www.thebehavioralscientist.com/articles/how-long-to-form-a-habit)). |
| Resume where the user left off | Moderate | A 2025 meta-analysis supports the Ovsiankina effect, the tendency to resume interrupted tasks ([Ghibellini & Meier](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html)). Abstract only. |
| Cliffhangers or "unfinished" hooks via the Zeigarnik effect | Rejected | The same meta-analysis found no memory advantage for unfinished tasks. |
| "Phone nearby drains cognition" as a motivator | Rejected | Failed pre-registered replication ([Acta Psychologica](https://pubmed.ncbi.nlm.nih.gov/36007374/)). |
| "21 days" or "66 days" habit timeline | Rejected | Lally's 66-day median applied to the 39 of 82 analyzable participants with good fits, and the range was 18-254 days. |

Three design consequences follow. First, the one sec evidence is about intercepting other apps, and the urge button this app will ship is user-initiated and inside the app. The effect sizes should therefore not be expected to transfer, and the notes did not find any evidence on an in-app, user-pressed pause. This is the largest evidence gap in the product's central feature, so the app should log every urge event with what the user chose afterward, which gives the developer his own data. Second, habituation is real: in the one sec data the steepest decline was in the first ~20 days and one participant said the wait became routine, and the Ulm authors recommend rotating intervention types because static ones lose effect. Rotate the pause format every few weeks (breathing circle, a saved quote, a one-line "why did I reach for this?" prompt). Third, no study compares 10-second, 60-second and 5-minute delays, and a 5-minute delay is likely to be bypassed. The recommended default is a 10-second pause with a skip, then an optional guided 60-90 second breathing screen the user chooses. **[Default]**

The avoid list follows from the same sources and is **[Inference]** except where attributed. Leave out infinite or "load more" lists, autoplay of the next item, endless "related" suggestions, which users in a YouTube study named as reducing their sense of agency ([Lukoff et al.](https://arxiv.org/pdf/2101.11778)), loss-framed streak copy and countdown timers, red streak badges, reset-to-zero screens, re-nag notifications, hidden stop or disable-reminder controls, random bonus content, fake levels, and outrage-shaped news. The notes found no research on news-induced doomscrolling, so the news cap rests on the app's own logic.

## Information architecture, screens and visual system

The notes could not establish how many bottom tabs the best-reviewed apps use, so the structure below is a suggestion, not a copied pattern. **[Default]** It uses four bottom destinations, which matches the 3-4 the visual research suggests, with labels always visible.

| Tab | Contents |
|---|---|
| Today | Daily plan card, progress ring, quote deck entry, today's 1-minute and 5-minute reads, news edition, recall prompts due, check-in, urge button |
| Library | Public-domain books, imported PDFs, reads archive by theme and length |
| Saved | Saved quotes, highlights, journal entries, search |
| Settings | Daily amount, reminder time, theme and text size, news sources, export, about and sources |

The screen list for the PRD and wireframes:

| # | Screen | Notes |
|---|---|---|
| 1 | Onboarding, 3 screens max | Purpose and a hero quote; daily amount (default 10 cards or 5 minutes) with optional reminder; theme and text-size preview. No account wall. Notification permission asked only after the reminder choice. |
| 2 | Today | One primary button ("Start today"). Progress ring shows text such as "6 of 10 min". |
| 3 | Quote deck | One card at a time, hard stop at N, counter "4 of 10", Next and Save buttons as swipe alternatives. |
| 4 | Read player (1 min, 5 min) | Length shown, highlight, save, optional one-line self-written summary at the end. |
| 5 | Recall prompt | Title only, "What do you remember?" free text, reveal, rate got it, partly, missed. |
| 6 | News edition | At most 5 items with source and date; opens externally or in an in-app browser; ends with a finish line. |
| 7 | Urge sheet | Opens in one tap from Today and from a launcher shortcut (**[Default]**). A 10-second pause, three choices (read 1 minute, breathe, close). |
| 8 | Breathing | 1, 3 or 5 minutes, always skippable, reduced-motion variant. |
| 9 | Journal prompt and entry | One prompt a day, free text, skippable. |
| 10 | Check-in | Morning intention, evening reflection, both optional, one line each. |
| 11 | Done for today | Calm full-screen end state; "Close the app" primary, "Read more anyway" as a text button. |
| 12 | Library list and book detail | Shows translator, year and source for each book. |
| 13 | Reader (book or PDF) | Chrome hides on tap, progress line 2-3 dp, position remembered. |
| 14 | Saved list, item detail, search | |
| 15 | Settings and sub-screens, export, sources and licenses | |

**Visual direction.** The only 2026 trend source the notes fetched ([daisyUI](https://trends.daisyui.com/ui-design-trends-2026/)) calls out type-first editorial layouts, calmer and more selective glass with opaque reading zones, and biophilic palettes as current, and calls neubrutalism a poor fit for calm wellbeing apps. The recommended direction is a type-first home with a large serif quote as the hero, warm paper surfaces, one muted accent, and no glass behind body text. **[Inference]** Avoid neon gradients, streak flames, stock meditation photography, and heavy shadows. The notes found no evidence that warm paper beats white for reading comfort or that any palette is "calming", so palette choice rests on contrast and legibility. The ratios below were computed in the notes with the WCAG relative-luminance formula and have not been independently rechecked.

Recommended palette, "Paper and Moss" (**[Default]**; two alternatives, "Dusk Indigo" and "Sand and Clay", are in the notes if the developer prefers them):

| Token | Light | Dark |
|---|---|---|
| bg | #F6F1E7 | #15130F |
| surface | #FBF8F1 | #1D1A15 |
| surfaceVariant | #EFE8DA | #26221C |
| text | #2A2622 (13.34:1 on bg) | #E8E2D6 (14.38:1) |
| text2 | #5E564C (6.41:1) | #B3AA9B (8.07:1) |
| accent | #3F6246 (6.12:1) | #9CC3A0 (9.48:1) |
| onAccent | #FFFFFF (6.89:1 on accent) | #10200F (8.68:1) |
| outline | #8A8173 (3.41:1, non-text only) | #7A7266 (3.91:1) |

An optional "True black" setting uses #000000 as bg, which gives text 16.28:1. The default stays #15130F because pure-black OLED pixels can smear during scroll and the battery saving is negligible, about 0.3% on one older phone ([Medium](https://medium.com/lookup-design/designing-a-dark-theme-for-oled-iphones-e13cdfea7ffe); [Android Authority](https://www.androidauthority.com/true-black-dark-mode-1003537)). Avoid #FFFFFF text on dark. The palette has no error or warning color, and the notes did not supply one. Choose a muted clay for errors, check it at 4.5:1 on both backgrounds, and never use red for streak or progress states. **[Gap, default stated]**

Typography. Pair Newsreader (quotes and reading) with Inter (UI). **[Default]** The notes recommend it as the safest pairing but could not fetch Google Fonts, so confirm the families and weights before committing. Bundle static TTF instances per weight if the React Native font loader does not handle variable axes. The scale comes from the notes' recommendations, not evidence:

| Role | Spec |
|---|---|
| Quote hero | serif 30 sp / 38, weight 400-500, max ~5 lines |
| Title large | serif 24 / 32 |
| Reader body | serif 18 / ~29, user range 15-26 sp, left aligned, 20-24 dp margins |
| UI body | sans 16 / 24 |
| Label | sans 14 / 20 medium |
| Caption | sans 12 / 16, never for essential information |

The measure target is 45-65 characters per line. Baymard puts the optimum at 50-75 and the WCAG ceiling at 80 ([Baymard](https://baymard.com/blog/line-length-readability)). A lab study found reading speed holds only above about 13 characters per line, which is the floor for large quote cards ([PMC7720185](https://pmc.ncbi.nlm.nih.gov/articles/PMC7720185)). The same study found phones are the most size-sensitive medium for simulated low vision, with reading 47.5% slower than maximum on phone against 15.9% on laptop, which justifies a font-size stepper (5-7 steps), a line-spacing option (1.4, 1.6, 1.8), and a serif or sans toggle in the reader. Offering Atkinson Hyperlegible is optional and **[Unverified]** for availability.

Motion and components, all **[Default]** and unsourced unless stated. Micro-feedback runs 100-150 ms, component transitions 250-350 ms, and shared-axis page transitions 300-400 ms. Springs are near critically damped (ratio ~0.9-1.0). No overshoot on reward moments. The breathing circle scales 0.6 to 1.0 over 4 seconds in and 6 seconds out (about 6 breaths a minute), with 4-7-8 and box options and sine-like easing. Under reduced motion it becomes a static circle with a text countdown. The quote card is 85-92% of the width, 3:4 to 4:5 aspect, 24-28 dp radius, tonal elevation in dark mode and shadows at 8% opacity or less in light. The progress ring is 56-72 dp with 6-8 dp rounded strokes, animates once, and closes with a quiet check, no burst. Bottom navigation uses the Material 3 bar at 80 dp with labels always visible and hides in the reader. Haptics are one light tick on card commit and an optional soft tick at breath phases, with a global off switch. No confetti, coins, XP, or completion sounds by default. The deck order is deterministic or theme-driven so there is no "the next one might be great" loop.

Accessibility. Use 48 dp touch targets with 8 dp gaps, `sp` for all text, and test at 100%, 130% and 200% font scale. Set `maxFontSizeMultiplier` around 1.6 on chrome and higher in the reader. Respect the system reduce-motion setting through `AccessibilityInfo.isReduceMotionEnabled`. Give each card a combined TalkBack description ("Quote 4 of 10: ... by ...") with custom Save and Skip actions, and expose the ring value as text. The 48 dp and TalkBack figures are standard guidance recalled by the notes, not fetched, so check them against Material and Android docs before locking the spec. **[Unverified]**

Microcopy follows the user's stored preference for plain, direct writing, and the notes' tone rules apply: second person, present tense, short sentences, no exclamation marks, no "Oops", no therapeutic claims. Examples from the notes: "That's enough for today.", "Welcome back.", "You're offline. Everything you've saved is still here."

## Stack: Expo SDK 57 with SQLite, and two decisions to settle by spike

Expo is the pragmatic choice for a developer fluent in JavaScript, and every Android feature in scope has at least one route. The notes found no sourced comparison against Flutter or Kotlin/Compose, so that comparison is an inference: a new language and toolchain for a JS developer, with Kotlin giving the cleanest widget and usage-stats access. Some Kotlin exposure is likely either way. Current facts: Expo SDK 57 shipped June 30, 2026 with React Native 0.86 and React 19.2 ([SDK 57](https://expo.dev/changelog/sdk-57.md)). Whether SDK 58 has shipped as of today was not checked. The New Architecture is always on and cannot be disabled from SDK 55 ([New Architecture guide](https://docs.expo.dev/guides/new-architecture.md)), so every library must support it. Expo Go cannot run native modules such as widgets, so use development builds. The APK build is a `"buildType": "apk"` profile in `eas.json` ([APK docs](https://docs.expo.dev/build-reference/apk/)). Local-build prerequisites (`eas build --local`, Windows path, minimum and target Android SDK) were not verified. Target API 36: edge-to-edge is mandatory and predictive back is on by default for such apps ([Android 16 changes](https://developer.android.com/about/versions/16/behavior-changes-16)).

| Concern | Recommendation | Version and status | Pitfall from the notes |
|---|---|---|---|
| Framework | Expo SDK 57, TypeScript, development builds | SDK 57, RN 0.86 | Use `expo@57.0.9` or later with Reanimated or worklets, and `57.0.17`+ for a dev startup fix; SDK 56 had a Hermes V1 memory regression ([SDK 56](https://expo.dev/changelog/sdk-56.md)) |
| Navigation | `expo-router` | ships with SDK | No longer depends on react-navigation from SDK 56 |
| State and styling | Zustand and plain `StyleSheet` with the token file | **[Default]**, versions unresearched | NativeWind v4 vs v5 and Tamagui were not researched |
| Storage | `expo-sqlite` | ships with SDK | See decision 1 below |
| Files and export | `expo-file-system` | ships with SDK | `copy()` and `move()` became async in SDK 56 |
| PDF (imported) | `react-native-pdf` | 7.0.5 (Fabric fixes, "Already closed" crash fix) ([release](https://github.com/wonday/react-native-pdf/releases/tag/v7.0.5)) | 383 open issues, native SIGSEGV crashes in `libpdfium`, progress stuck at 0% ([issues](https://github.com/wonday/react-native-pdf/issues)). Test open and close cycles early. |
| PDF alternative | `react-native-better-pdf` | v1.0.0, needs `react-native-nitro-modules` 0.37+, API 24 ([releases](https://github.com/gmi-software/react-native-better-pdf/releases)) | Very young, search and selection only on Android 12-14 with SDK extension 13+. Spike only if the default fails. |
| Notifications | `expo-notifications`, inexact daily trigger | ships with SDK | Test on a dev build, not Expo Go. The `notification` field in app.json was removed in SDK 55. Exact alarms are denied by default on Android 14+ ([Android docs](https://developer.android.com/about/versions/14/changes/schedule-exact-alarms)), so skip them. |
| Background refresh | Refresh on app open when stale over ~12 hours; `expo-background-task` as a bonus | WorkManager, 15-minute minimum, not guaranteed, stops after a force kill ([docs](https://docs.expo.dev/versions/latest/sdk/background-task)) | `expo-background-fetch` is deprecated |
| RSS parsing | `fast-xml-parser` **[Unverified]** | not checked | `react-native-rss-parser` looks stale: no releases, 17 open PRs ([GitHub](https://github.com/jameslawler/react-native-rss-parser)) |
| Widget | Jetpack Glance through a config plugin | Glance 1.1, API 26+ ([blog, single non-primary source](https://reactnativerelay.com/article/react-native-android-widgets-expo-glance-2026)) | Needs `updateAll` to redraw; `updatePeriodMillis` has a 30-minute floor and is unreliable in Doze; PendingIntents need `FLAG_IMMUTABLE`; Samsung and Xiaomi launchers differ. Alternative `react-native-android-widget` is unverified (version 0.20.1 seen, not opened). |
| Audio | `expo-audio` or `expo-video` if ever needed | | `expo-av` was removed in SDK 55 |
| Usage stats | custom Expo module likely | candidates only | `@brighthustle/react-native-usage-stats-manager` has no stated New Architecture support |
| Layout | `react-native-safe-area-context`, edge-to-edge | | `SafeAreaView` is deprecated in RN 0.81+ |

Untouched by any source in the notes: expo-speech, expo-local-authentication, expo-haptics, Reanimated or Moti or Skia status, MMKV, WatermelonDB, AsyncStorage, Jest and Maestro. Treat each as an open item to check before it enters the technical document.

**Decision 1, storage.** **[Default]** Use `expo-sqlite` as the single store for relational data and seed bundled content from JSON on first launch. The notes only verified that `expo-sqlite` is maintained in step with each SDK and gained `ArrayBuffer` support in SDK 56; the four-way comparison against MMKV, WatermelonDB and AsyncStorage was not done. If the developer wants a key-value store for settings, that is a separate choice the notes cannot inform. Export is a JSON dump written through `expo-file-system`. Android auto-backup and restore behaviour was not researched.

**Decision 2, EPUB versus PDF.** The notes researched PDF viewers but not EPUB or HTML pipelines (epub.js, Readium, conversion tools). **[Default]** Treat the bundled public-domain library as reflowable text: at build time, convert Standard Ebooks or Gutenberg source into chapter-split HTML or Markdown stored with the app, and render it in a custom reader that owns theme, font size, highlights and quote locators. Use `react-native-pdf` only for PDFs the user imports himself. Reasons: PDFs are fixed layout and cannot reflow to the user's font and theme, PDF text selection for highlights is the weakest part of both libraries, and the quote locators in the data model need stable chapter and section anchors. The reasons are my inference. Run a two-day spike on one book (Meditations, Gutenberg #2680 or Standard Ebooks) to confirm that rendering, highlight anchoring and resume work before committing, and fall back to a WebView-based EPUB renderer if they do not.

**Data model.** One shared content envelope with source, license and verification fields lets any legal or attribution question be answered from the data. The shape below follows the content notes, and I added the user-state tables.

```
content (seeded, read-only)
  quotes(id, text<=60w, author, work_id, locator, translator, edition_year,
         categories, status[verified|paraphrase|disputed|misattributed],
         verified_against, license, rights_note)
  books(id, title, author, translator, original_pub_year, translation_year,
        license, pd_basis, source_site, source_url, gutenberg_id, sha256, categories)
  chapters(id, book_id, ord, title, word_count, body_path)
  reads(id, kind[excerpt|explainer|book-summary], duration_min, word_count, body_md,
        source_work_id, origin[original|pd-excerpt],
        generated_by{model,date,human_reviewed}, references)
  prompts(id, kind[journal|checkin|recall], text)
  feeds(id, url, etag, last_modified, last_status, terms_url, topic)

state (user data)
  digest_items(id, feed_id, title, url, published_at, snippet<=200, topic,
               fetched_at, read, saved)
  saved(id, ref_type, ref_id, created_at)
  highlights(id, ref_type, ref_id, anchor, text, note, created_at)
  journal_entries(id, prompt_id, body, created_at)
  checkins(id, date, kind[morning|evening], text)
  sessions(id, date, minutes_read, items_done, completed)       -- drives streak view
  urge_events(id, ts, choice[read|breathe|close|skip], seconds_paused)
  srs_cards(id, ref_type, ref_id, step, due, last_rating, retired)
  reviews(id, srs_card_id, ts, rating, recall_text)             -- the log; keep forever
  reading_position(book_id, chapter_id, offset | page, updated_at)
  settings(key, value)
```

Reviews are logged from day one so that a later move to FSRS is a data migration, not a restart. FSRS tracks retrievability, stability and difficulty per card and Anki's manual says its users do fewer reviews at the same retention ([Anki manual](https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm)). A vendor page claims about 25% fewer daily reviews than SM-2 at 90% retention, which is unverified marketing ([Diane](https://www.diane.app/en/guides/fsrs-vs-sm2)). The `ts-fsrs` library name is from the notes' background knowledge and is not verified. **[Unverified]**

## Content: you will build it, verify it, and keep it public-domain

Content is the schedule risk. The notes verified two things: Project Gutenberg #2680 is Marcus Aurelius' Meditations, with an EPUB at `https://www.gutenberg.org/cache/epub/2680/pg2680.epub` ([Gutenberg](https://www.gutenberg.org/ebooks/2680)), and Standard Ebooks carries the George Long translation in EPUB, AZW3 and KEPUB under a CC0 dedication for its own production work ([Standard Ebooks](https://standardebooks.org/ebooks/marcus-aurelius/meditations/george-long)). Standard Ebooks itself warns the text is believed free in the US but may still be under copyright elsewhere. Gutenberg #55317 is a second Meditations edition whose translator the notes could not identify, so do not ingest it until checked.

**Legal rule for books.** A translation is its own copyrighted work, so the author's death date does not matter; check the translator and the publication year. Pakistan protects literary works for the author's life plus 50 years from the start of the next calendar year ([Wikipedia](https://en.wikipedia.org/wiki/Copyright_law_of_Pakistan)). The notes did not read the statute and found no separate term for translations, so confirm the current term before relying on it. The US pre-1931 rule is the notes' background knowledge, not a fetched source. **[Unverified]** The notes' working rule, which I adopt as **[Default]**, is: ingest only translations published before 1931 whose translators died before 1976. Long (d. 1879), Higginson (d. 1911), Common (d. 1919), Zimmern (d. 1934) and Cotton (d. 1687) pass by the notes' reasoning. Loeb volumes after 1930, such as Basore's 1932 Seneca, fail the US test, and modern translations (Hays, Hard, Waterfield, Mensch) are in copyright and stay out. Prefer Standard Ebooks, then Gutenberg, then Internet Archive scans only when no clean text exists, and use their text rather than a commercial reissue because modern introductions and notes can carry their own copyright. Record `pd_basis` for every book. This is practical guidance, not legal advice. Keeping the library public-domain only also preserves the option of publishing the app later.

The starter library below is the notes' candidate list. **[Unverified]**: only Meditations has a confirmed ID. Each other title needs a catalogue lookup that records the ebook ID, translator and edition year before ingestion. I trimmed the notes' list of 24 to the 22 titles below, dropping Think and Grow Rich and the Law of Success (US status uncertain), Plutarch, Poor Richard's Almanack and the stand-alone Ecclesiastes and Proverbs item.

| Area | Candidate titles |
|---|---|
| Stoicism | Marcus Aurelius, Meditations (Long, confirmed); Epictetus, Enchiridion (Carter or Higginson) and Discourses (Long or Matheson); Seneca, Moral Letters (Gummere or an older translation) and Minor Dialogues including On the Shortness of Life (Stewart, 1889); Cicero, On Duties (Peabody) |
| Psychology | William James, The Principles of Psychology and Talks to Teachers |
| Philosophy | Montaigne, Essays (Cotton); Schopenhauer, Counsels and Maxims (Saunders); Nietzsche, Beyond Good and Evil (Zimmern) and Zarathustra (Common); Aristotle, Nicomachean Ethics (Peters or Ross); Machiavelli, The Prince (Marriott); Sun Tzu, The Art of War (Giles) |
| Self-reliance and habit | Thoreau, Walden; Emerson, Essays: First Series; James Allen, As a Man Thinketh; Franklin, Autobiography |
| Money and economy | Adam Smith, Theory of Moral Sentiments or Wealth of Nations; Clason, The Richest Man in Babylon (US status to be checked); Mackay, Extraordinary Popular Delusions |

**Quotes.** The notes found no clean, permissively licensed bulk dataset. Quotable is MIT-licensed code with no stated data provenance and users asking why the API keeps going down ([GitHub](https://github.com/lukePeavey/quotable); [discussion](https://www.github.com/lukePeavey/quotable/discussions/215)). Misattribution is common: "Everything we hear is an opinion, not a fact" traces to Meditations 2.15, where Marcus is quoting the Cynic Monimus ([Modern Stoicism](https://modernstoicism.com/?p=7380)). The build plan, **[Default]**, mines 8-40 word sentences from the ingested public-domain texts, tags them (stoicism, psychology, philosophy, discipline, focus, habits, money, mortality), and ships a quote only if it has a locator checked against the exact translation. A famous line in Hays's wording is not in Long's text, so the app must show Long's wording or drop the quote. Use Wikiquote only to find where a line lives. Its text is probably CC BY-SA, which the notes did not verify, so copy from the book, not from the wiki. Keep modern authors out of the legal-safe core set. The notes' target is 60-100 quotes in each of 8 categories, so 480-800 in total. At a deck of 10 a day that is only 48-80 days before a quote repeats. Repeats are acceptable, since daily quotes are rarely read once and the recall ladder resurfaces them anyway, but the pool size should shape the default: I recommend a v1 floor of about 200 verified quotes drawn from Meditations, the Enchiridion and Walden, with the daily deck rotated so no quote returns within 14 days, and a smaller default deck (5) if the pool stays thin. **[Default]**

**Short reads.** Ideas and facts are not copyrightable but expression is, so the safe order is: excerpt cards from public-domain text, original explainers of mental models and biases, and summaries of public-domain books. Do not paraphrase a commercial summary or a modern bestseller chapter by chapter. The notes sized a 1-minute read at ~150 words and a 5-minute read at ~750. Those figures imply 150 words a minute, below typical adult silent-reading speeds, so calibrate the tiers by timing yourself (this is why calibration appears in the feature list). **[Inference]** An LLM can draft at build time from supplied public-domain text or a concept outline, then a human edits. Store `generated_by`, model, date and `human_reviewed`. Verify every named study against its abstract, because pop-psychology claims such as ego depletion have failed replication, and edit to plain prose because "AI-sounding" text is the Blinkist complaint. Do not ask a model to summarize a modern bestseller.

**News digest.** The notes could not reach any feed host from their sandbox, so no feed URL is verified. The candidates below are from memory. **[Unverified]** Probe them from the developer's machine first, for example `for u in ...; do curl -sIL -m 15 -A "Mozilla/5.0" -o /dev/null -w "%{http_code} $u\n" "$u"; done`.

| Topic | Candidate feeds |
|---|---|
| AI and tech | `news.ycombinator.com/rss`, `hnrss.org/frontpage` (supports `?points=100`), `technologyreview.com/feed/`, `feeds.arstechnica.com/arstechnica/index`, `huggingface.co/blog/feed.xml`, `importai.substack.com/feed`, `openai.com/news/rss.xml`; The Batch and Ben's Bites RSS availability unconfirmed |
| Pakistan economy | `dawn.com/feeds/business`, `brecorder.com/feeds/latest-news`, `tribune.com.pk/feed/business`, `profit.pakistantoday.com.pk/feed/`; paths change and some sites block bots; State Bank of Pakistan posts press releases on its own site |
| Global economy | `feeds.bbci.co.uk/news/business/rss.xml`, Guardian section feeds, NPR, IMF and World Bank blogs; skip Economist, FT, Bloomberg, WSJ (paywalled); Reuters closed its public RSS around 2020; AP has no general free feed |

The store-and-display rule is **[Default]**: keep title, source, URL, date and the feed's own description capped at about 200 characters, link out for the article, send a descriptive User-Agent, honour `robots.txt`, and cache with ETag and If-Modified-Since. The notes did not read any outlet's terms of service, so that stays an open item. Do not AI-summarize paywalled articles, and do not summarize free ones from their body text. The daily edition should compile once at a time the user picks, with a default cap of 5 items (3 AI, 2 economy) that I chose, since the notes give no number. **[Default]** A refreshing news list is exactly the surface the app exists to avoid, so there is no pull-to-refresh and the edition ends.

**Spaced recall.** Ship a fixed ladder of 1, 3, 7, 14, 30, 60 and 120 days. "Got it" moves up a step, "Partly" holds, "Again" returns to step 1, and "Hide forever" retires the item. This ladder comes from the content notes and is consistent with the Cepeda gaps. The two note files disagree on volume: the content notes cap reviews at about 5-10 a day, while the UX notes suggest 1-2 prompts a day to stay finite. **[Default]** Start at a cap of 3 a day, adjustable to 10. Use write-then-reveal free recall for reads, because that is where the retrieval evidence applies, and a quick tap rating for quotes, where recall is fuzzy and low stakes.

## Risks and what to check first

| Risk | Basis | Mitigation |
|---|---|---|
| Content takes longer than code | Library, quotes and reads are all hand-built and verified; nothing was verified beyond Meditations | Time-box v1 to ~200 quotes and ~30 reads (the read count is my figure, not the notes'); mine Meditations, Enchiridion and Walden first |
| No feed verified | Sandbox blocked every host; some Pakistani feeds change paths or block bots | Run the probe locally before building v1.2; keep digest behind a feature flag |
| In-app urge button has no direct evidence | One sec evidence is for intercepting other apps; this button is user-initiated | Log `urge_events`; review after 3 weeks; rotate the format |
| Habituation | Steepest decline in the first ~20 days in one sec data | Rotate pause content every few weeks |
| PDF viewer instability | 383 open issues; `libpdfium` SIGSEGV reports | Spike open and close cycles on a large PDF; keep `react-native-better-pdf` as fallback |
| Widget needs native code | Expo's own widget work is iOS only; Glance guidance is from a single blog | Defer to v2; budget a small Kotlin module |
| Reminder reliability on Pakistani OEM phones | Aggressive background kills on Xiaomi, Oppo and Vivo were named but not researched | Test on the developer's actual phone; add an in-app "due today" state so the reminder is never the only entry point |
| Wrong attribution or in-copyright text | Misattributed Stoic quotes are common; translations carry their own copyright | Locator and `verified_against` required to ship; `pd_basis` on every book |
| LLM-drafted reads sound generic or invent studies | Blinkist reviewers complain of AI-sounding text; replication failures | Human edit, provenance fields, verify each named study |
| Library maintenance under the New Architecture | Mandatory since SDK 55 | Test each native library on a dev build in week one |
| Stored evidence is mostly US students and MTurk workers | The Fitz sample was India-based, not Pakistan; no Pakistan evidence found | Treat all effect sizes as directional |
| Feature creep | Stoic and Reader are the cautionary examples | Phase gate in the table above |

## Conclusion

The notes change the question from "which features" to "what does the app refuse to do". The strongest evidence supports a small number of mechanisms (spaced free recall, a short pause before acting, a bounded daily set), while the popular ones (cliffhangers, streak fear, "66 days") are contradicted or unsupported. A product that ships fewer than its competitors and ends each day on purpose is therefore the evidence-aligned version, not a compromise. The weak point is the centerpiece: the evidence for pauses is about intercepting other apps, and this app's urge button depends on the user pressing it. Instrumenting it from the first build turns that gap into the developer's own data.

Before the PRD is final, five items need to be verified or decided: run the feed probe locally, look up and record IDs and translators for the other 21 starter titles, spike EPUB-style rendering against `react-native-pdf` on one book, confirm the storage and Zustand choices on a dev build, and check Material and Android documentation for the touch-target, motion and type values that the notes recalled but could not fetch. Until those are done, everything labelled **[Default]** or **[Unverified]** above should be treated as a placeholder, not a specification.
