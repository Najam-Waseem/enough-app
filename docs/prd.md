# Enough PRD

Nov 6, 2026

Enough is a personal Android app that replaces doom scrolling with a short, finite daily session of quotes, reads, recall and one capped news edition, and it ends each day on purpose. Enough is a working title.

## Goal and scope

The job of this app is simple: when you reach for Instagram out of boredom, you open Enough instead, get something worth reading, and hit a clear stop. It is for one person, works offline, and is installed as an APK on your own phone. There are no accounts, no sharing and no leaderboards.

Version 1 has to prove one thing: that a finite daily set, plus an urge button inside the app, pulls you away from scrolling often enough to matter. Everything else is secondary to that.

- **Platform:** Android only, sideloaded APK, no Play Store release.
- **Data:** all on the device in SQLite. The only network use is a once-a-day news fetch, added later.
- **Daily set:** 10 quote cards, one 1-minute read, one 5-minute read, up to 5 news items, up to 3 recall prompts. Each number is adjustable in settings.
- **Content rule:** books and quotes come from public-domain texts only, so the library stays clean.
- **Evidence note:** pauses and spaced recall have decent support in the research. The in-app urge button does not have direct evidence, because the studies cover blocking other apps. v1 therefore logs every urge event so you get your own data after three weeks.

## A day in the app

One session should take about 15 to 20 minutes and end by itself.

1. **Open on Today.** One big button, "Start today", and a progress ring showing minutes done.
2. **Quote deck.** Ten cards, one at a time, counter at the top ("4 of 10"). Swipe or tap Next. Tap Save on any you want to keep.
3. **One-minute read.** A short passage or explainer with its length shown up front.
4. **Five-minute read.** The same format, longer. Highlight a line, and optionally write one sentence in your own words at the end.
5. **Recall.** Up to three saved items come back on a 1, 3, 7, 14, 30, 60, 120 day ladder. You type what you remember, then reveal the answer and rate yourself.
6. **News edition (v1.2).** At most five items, headline and snippet, then a visible finish line.
7. **Check-in.** One line each for a morning intention and an evening reflection, both optional.
8. **Done for today.** A calm full screen: "That's enough for today." The main button closes the app. A small text link says "Read more anyway".

**The urge button** sits on Today and as a launcher shortcut. One tap opens a 10-second pause with three choices: read for one minute, breathe for 60 to 90 seconds, or close. It can always be skipped, and every press is logged with what you chose.

## Requirements by phase

Phases follow the content risk: v1 needs only text you author or mine from public-domain books. The library and news depend on things nobody has verified yet.

| ID | Requirement | Priority | Phase |
| --- | --- | --- | --- |
| R1 | Today screen with one primary button and a progress ring in minutes | Must | v1 |
| R2 | Quote deck: default 10 cards (adjustable 5 to 20), counter, hard stop, Save, no endless scroll | Must | v1 |
| R3 | 1-minute and 5-minute reads with length shown on each | Must | v1 |
| R4 | Done-for-today end state with Close as the main action | Must | v1 |
| R5 | Urge button: 10-second pause, three choices, skippable, every press logged | Must | v1 |
| R6 | Breathing screen: 1, 3 or 5 minutes, box and 4-7-8 patterns, reduced-motion version | Must | v1 |
| R7 | Save quotes, highlight inside reads, add a short note | Must | v1 |
| R8 | Spaced recall on a fixed ladder, free-recall prompt for reads, tap rating for quotes, review log kept forever | Must | v1 |
| R9 | Daily journal prompt and optional morning and evening check-in | Should | v1 |
| R10 | Quiet streak: low daily bar, automatic freezes, a "welcome back" message, no reset-to-zero screen | Should | v1 |
| R11 | One optional daily reminder at a time you choose | Should | v1 |
| R12 | JSON export of everything you wrote and saved | Should | v1 |
| R13 | Dark mode, text-size stepper, serif or sans toggle | Must | v1 |
| R14 | Library of public-domain books in a custom reader with resume, themes and highlights | Should | v1.1 |
| R15 | Import your own PDFs and read them with a PDF viewer | Could | v1.1 |
| R16 | Search across quotes, highlights and journal | Should | v1.1 |
| R17 | Weekly review: days read, items recalled, urge events and what you chose | Should | v1.1 |
| R18 | Reading-speed calibration so 1-minute and 5-minute reads are honest | Should | v1.1 |
| R19 | Daily news edition: up to 5 items, headline, snippet, link out, no pull-to-refresh | Should | v1.2 |
| R20 | Home-screen widget with the quote of the day | Could | v2 |
| R21 | Text-to-speech for any read | Could | v2 |
| R22 | FSRS scheduling in place of the fixed ladder | Could | v2 |
| R23 | Pause overlay on other apps (needs special Android permissions) | Could | v2 |

**Non-functional requirements.** Cold start under 2 seconds on your phone. Everything except news works with no connection. Text uses `sp` units and survives 200% font scale. Touch targets are at least 48 dp. Nothing leaves the device.

## Extra features worth adding

These are not in the requirements above. They are ranked by how much they help the real goal, which is staying off the feed. Add one at a time, after you have used the core for two weeks.

| Rank | Feature | Why it earns a place | Fits |
| --- | --- | --- | --- |
| 1 | Swap prompt at your scroll hours: after a time you set (say 11 pm) the app opens to one calm reading instead of the full home screen | Meets the habit at the moment it happens | v1.1 |
| 2 | Intention tap before reading: learn, calm down, bored, avoiding something | After a few weeks it shows what triggers the urge | v1.1 |
| 3 | Weekly trend brief: five bullets on the week in AI and the economy, written once on Sunday | Replaces daily news refreshing with one finite read | v1.2 |
| 4 | Mental model cards: one per day (inversion, sunk cost, second-order thinking) with an everyday example | Short, finite and good recall material | v1.1 |
| 5 | One idea of the week: a single concept shown in different forms all week | Repetition without a feed | v1.1 |
| 6 | Replacement log: one line on what you did with the time you saved | More motivating than a streak number | v1.1 |
| 7 | Compare views: the same topic (anger, discipline) from Seneca, Epictetus and a modern psychologist | Deepens understanding, not just exposure | v2 |
| 8 | Mood and energy chart built from check-ins | Shows which days were rough and what they share | v2 |
| 9 | App lock with fingerprint or PIN | Your journal is private | v1.1 |
| 10 | Quote as lock-screen wallpaper image | You see it all day without opening anything | v2 |
| 11 | Random book page for a one-minute read | Easy way into the library | v1.1 |
| 12 | Reading goals: finish this book by the 30th, pages per day worked out for you | Gives the library a direction | v2 |
| 13 | Concept bank: save new words and ideas into the recall ladder | Turns reading into retained vocabulary | v2 |
| 14 | Reading stats: pages, minutes, books finished | Light feedback, kept off the home screen | v1.1 |

The news side stays small on purpose. A capped list with a topic picker (AI tools, jobs, Pakistan economy, global markets) and a save-for-later list limited to 10 items works. A refreshing list does not.

## Design rules from UX psychology

The research was uneven. These rules keep what held up and drop what did not.

| Rule | Strength | Caveat |
| --- | --- | --- |
| Space the recall and ask for free recall first, feedback second | Strong | Gains are for facts, not deep understanding. Don't promise more than that. |
| Add a short pause before acting on an urge | Moderate | Evidence is from an app that intercepts other apps, not an in-app button. Log urge events to get your own data. |
| Use an urge-surfing frame ("notice it, it passes") | Moderate | One smoking trial. The urge itself did not shrink, behaviour changed. |
| Let the user pick one reminder time and batch the rest | Moderate | One two-week trial supports batching. "One a day" is my own limit. |
| Make starting easy: open on Today, one primary button | Moderate | Framework from BJ Fogg, practical rather than tested here. |
| Forgiving streaks: low bar, freezes, welcome back | Weak | The strongest figures are company-reported. One missed day did not break habit formation in the main study. |
| Resume where the user left off | Moderate | Tendency to resume interrupted tasks is supported. |
| Cliffhangers and unfinished-task hooks | Rejected | A 2025 meta-analysis found no memory benefit. |
| "21 or 66 days to form a habit" | Rejected | The 66-day figure is a median of a subgroup, range 18 to 254 days. |

**Rotate the pause.** In the one-sec data the steepest drop in app opens came in the first 20 days, then levelled off. Change the pause format every few weeks: breathing circle, a saved quote, or one question such as "Why did I reach for this?".

**Leave out:** endless or load-more lists, autoplay of the next item, endless related content, red streak badges, countdown timers, re-nag notifications, hidden off switches, random bonus content, fake levels and outrage-shaped news.

## Success measures

Check these after three weeks of daily use. The app logs the data for all of them, and none need a server.

| Measure | Target after 3 weeks | Where it comes from |
| --- | --- | --- |
| Days you finished the daily set | 15 of 21 or more | sessions table |
| Urge presses where you chose read, breathe or close instead of skipping | More than half | urge_events table |
| Recall prompts answered | 70% or more of those shown | reviews table |
| Your own estimate of daily time on social apps | Down from your starting figure | weekly review entry |
| Is the app the first thing you open when bored? | Yes on most days | your own answer in the weekly review |

The targets are my suggestions, not research figures. Adjust them once you know your starting point. If the urge button is rarely pressed, change where it sits before you change anything else.

## What the app will not do

- No accounts, login, sharing, public profiles or leaderboards.
- No infinite scroll, "load more", autoplay or endless related items.
- No pull-to-refresh on the news edition. It is compiled once a day.
- No confetti, coins, XP, levels or completion sounds.
- No guilt copy. A missed day gets "Welcome back", not a broken streak.
- No commercial book summaries. Reads are original or excerpted from public-domain text.
- No server holding your data. Backup is a file you export yourself.

## Risks and open decisions

Content is the real risk, not code. Quotes, reads and the library are all built by hand, and almost nothing about them has been verified yet.

| Risk or decision | What to do |
| --- | --- |
| Content takes longer than the app | Time-box v1 to about 200 verified quotes and 30 reads. Mine Meditations, the Enchiridion and Walden first. |
| No news feed has been tested | Run a curl check from your own machine before building v1.2. Keep news behind a feature flag. |
| In-app urge button has no direct evidence | Log urge events and review after three weeks. |
| Wrong attribution or in-copyright text | Every quote needs a locator checked against the exact translation. Every book records why it is public domain. Only Meditations has a confirmed ID so far. |
| PDF viewer instability | `react-native-pdf` has 383 open issues and native crash reports. Use it only for PDFs you import. |
| Reminders may not fire on some phones | Xiaomi, Oppo and Vivo kill background apps. Test on your own phone and show a "due today" state inside the app. |
| Habituation | Rotate the pause format every few weeks. |
| Feature creep | Add one extra feature at a time, after two weeks of use. |
| Open decision: storage | Default is SQLite. Confirm on a development build. |
| Open decision: books as text or PDF | Default is reflowable text for bundled books. Spend two days testing it on one book first. |
| Open decision: daily recall volume | Default is 3 a day, adjustable to 10. |

The palette still needs an error colour. Pick a muted clay and check it reaches 4.5:1 on both backgrounds.

## Sources

Research gathered on 2026-11-06. Several pages could not be opened, so the research notes label unverified items, and this PRD carries those labels forward.

- [Haliburton et al., one sec study (CHI 2024)](https://www.medien.ifi.lmu.de/pubdb/publications/pub/haliburton2024chi/haliburton2024chi.pdf)
- [Bowen and Marlatt, urge surfing trial](https://pubmed.ncbi.nlm.nih.gov/20025372/)
- [Donoghue and Hattie, learning techniques meta-analysis](https://www.frontiersin.org/articles/10.3389/feduc.2021.581216/full)
- [Cepeda et al., spacing gaps](https://www.evullab.org/pdf/CepedaVulRohrerWixtedPashler-PS-2008.pdf)
- [Fitz et al., notification batching](https://static1.squarespace.com/static/57a40c19414fb54f51f8095f/t/614a55faa7b89e25f4e48ad1/1632261627146/2019+Fitz+Batching.pdf)
- [Rixen et al., the scrolling loop](https://www.uni-ulm.de/fileadmin/website_uni_ulm/iui.inst.100/1-hci/hci-paper/2023/4-TheLoopAndHowToBreakIT.pdf)
- [Fogg Behavior Model](https://behaviormodel.org/)
- [Mobbin, streak design study](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs)
- [Mozilla, future of Pocket](https://support.mozilla.org/kb/future-of-pocket)
- [Project Gutenberg, Meditations](https://www.gutenberg.org/ebooks/2680)
- [Standard Ebooks, Meditations (Long)](https://standardebooks.org/ebooks/marcus-aurelius/meditations/george-long)
- [Modern Stoicism, misattributed quotes](https://modernstoicism.com/?p=7380)
