# UX patterns and behavioural design for a calm, finite, anti-doom-scrolling app (Enough)

Researched 2026-11-13. Evidence is marked **[Evidence]** (peer-reviewed or primary data), **[Official]** (vendor/platform docs), **[Opinion]** (blogs, critiques, concept work). Pre-2020 sources are marked **(pre-2020)**.

## 1. How comparable apps structure their home / today screen

### Takeaway
Shipped wellbeing apps converge on a "today" surface with a short, time-of-day list of activities and one-tap starts, but the best-documented examples (Headspace, Finch) still lean on long scrolling home screens or reward loops; publicly sourced teardowns are thin and mostly opinion. For Enough, the transferable pattern is "a short fixed list for today, user-chosen, with one clear next step", not the reward wrapper.

### Cited Findings
- **[Official]** Headspace rolled out a "refreshed Today tab" in June 2026 "based on feedback from our members", adding a conversation spot for its Ebb feature "just below your daily essentials" — [Headspace Help Center](https://help.headspace.com/hc/en-us/articles/51443842967195-Refreshed-Today-Tab-Experience-June-2026) (full article not read; only the search snippet).
- **[Opinion]** A review describes Headspace's Today tab as giving one-tap access to activities of varying length for morning, afternoon and night — [raw.studio case study](https://raw.studio/blog/how-headspace-designs-for-mindfulness/).
- **[Opinion]** A UX review notes the Headspace home screen "is quite long and requires significant scrolling", suggesting a more compact layout — same search set, [raw.studio](https://raw.studio/blog/how-headspace-designs-for-mindfulness/).
- **[Opinion / weak data]** raw.studio reports Headspace onboarding tweaks raised session-one and home-screen views "but nothing changed in regards to week two retention" — [raw.studio](https://raw.studio/blog/how-headspace-designs-for-mindfulness/). A simple breathing exercise was placed as one of the first home-screen activities — [Kristen Berman, Substack](https://kristenberman.substack.com/p/what-design-teams-can-learn-from).
- **[Opinion]** Student/concept work argues Headspace's Today screen "doesn't offer a clear next step" and proposes a Duolingo-style "Journey" path — not shipped; via [Headspace redesign concepts](https://alexjohnlucas.squarespace.com/headspace).
- **[Opinion]** Finch home screen: virtual pet, adventure progress bar, list of daily goals with completion buttons, bottom nav — [screensdesign.com](https://screensdesign.com/showcase/finch-self-care-pet). Users define their own goals; "a 'successful' day is ultimately up to the user" — [Pratt IxD critique 2026](https://ixd.prattsi.org/2026/02/design-critique-finch-self-care-pet-ios-app/).
- **[Opinion]** Finch's core loop is explicitly reward-based: tasks → energy, outfits, decor → evolve pet, unlock areas — [Deconstructor of Fun](https://www.deconstructoroffun.com/blog/x0hd2ssr80y5n7gv0w967pg7hwd7tl). The home-screen widget keeps the pet visible as a passive nudge — [Android Authority review](https://cellphoneplans.androidauthority.com/CellPhones/Guides/finch-self-care-app-review).
- **[Opinion]** Readwise Daily Review is a fixed-size session ("five of your highlights"); a user contrasts it with Anki/Feedly, which "have a fixed end, and you've hit zero" — [mickmel.com](https://mickmel.com/a-little-readwise-every-day), [mickmel.com/readwise-at-the-end](https://www.mickmel.com/readwise-at-the-end).
- **[Official]** Readwise's Aug 2026 update rebuilt the mobile Daily Review with "a completion screen worthy of your streak" (no design detail) — [Readwise update Aug 2026](https://readwise.io/reader/update-aug2026). Readwise also writes about "adding intention to spaced repetition" — [Readwise blog](https://blog.readwise.io/adding-intention-to-spaced-repetition/) (not read in full).

### Inferences
- Enough's home screen should be a short, fixed, ordered list (the day's plan) with one visually primary "next" item, fitting on one screen without scrolling. This directly avoids the Headspace criticism (long scroll, unclear next step) without importing Duolingo-style path gamification.
- Finch's "user defines what success means today" is a useful non-gamified idea (e.g. let the user choose which optional items, like news or video, belong in their day). Its pet/currency loop conflicts with Enough's no-rewards rule.
- Readwise shows that a finite daily review with a visible end is a recognised, liked pattern; but it ties the end screen to a streak, which Enough should not copy.

### Gaps
- No primary teardowns found for Calm, Opal, ScreenZen, Duolingo, Strava or Blinkist home screens in this pass (search budget). Mobbin/Page Flows hold screenshots but need login; not reviewed.
- Headspace's June 2026 Today tab article was seen only as a snippet.
- The "66% of users who bounce from Today turn to Explore" Headspace figure appeared in an unverified Google Doc; excluded.

## 2. Evidence on friction/pause interventions, finite feeds and stopping cues

### Takeaway
Strongest evidence: the one sec PNAS 2023 study and its CHI 2024 follow-up show a short delay plus an easy "don't open" option cuts app openings substantially and lasts over months; the dismiss option, not the message, does most of the work. Autoplay and recommendations reduce sense of agency; removing infinite scroll / autoplay increases it.

### Cited Findings
- **[Evidence]** Grüning, Riedel & Lorenz-Spreen, PNAS, Feb 2023, "Directing smartphone use through the self-nudge app one sec": 719 new iOS users recruited, 280 used it all 6 weeks. Intervention: ~10 s delay with a moving/breathing screen, a short deliberation message, and an option to dismiss the open attempt — [PMC9974409](https://pmc.ncbi.nlm.nih.gov/articles/PMC9974409).
  - 36% of open attempts were abandoned after the intervention appeared (43% in week 1, ~32–34% later).
  - Weekly open attempts fell 37% (166 in week 1 to 105 in week 6); actual target-app openings fell 57% over six weeks.
  - Self-report: about 77 fewer minutes/day, less problematic use, more satisfaction with consumption (large effects). 69% said they had partly or mostly solved their problem.
  - Preregistered online experiment (N = 500, ~100 per arm): the **dismiss option** alone was the strongest feature and matched the full combination; the **time delay** worked alone but added nothing beyond dismiss; the **generic deliberation message was not effective**; the full combination was not better than dismiss alone (authors suggest overload). The breathing screen was not tested separately.
  - Limitations: no randomised control in the field study, self-selection, dropouts, iOS-only, mostly self-report, 6 weeks only; co-author Riedel created the app (conflict of interest).
  - Authors' implications: prioritise a simple one-tap dismiss; keep interventions simple; explore personalised, user-chosen messages.
- **[Evidence]** Haliburton, Grüning, Riedel, Schmidt & Terzimehić, CHI 2024, "A Longitudinal In-the-Wild Investigation of Design Frictions to Prevent Smartphone Overuse": usage logs from 1,039 organic one sec users over an average 13.4 weeks, plus 249 survey responses. Users overwhelmingly target social media; frictions reduce open attempts and lead to "more intentional app-openings over time" (fewer opens, but a larger share continue through the friction); users take periodic breaks, usage rises during breaks, and "quickly rebound" when they resume — [CHI '24 paper PDF](https://www.medien.ifi.lmu.de/pubdb/publications/pub/haliburton2024chi/haliburton2024chi.pdf), DOI 10.1145/3613904.3642370.
- **[Evidence, cited within Haliburton 2024]** Frictions are meant to "impede the user long enough to spark reflection without fully blocking", shifting from automatic to deliberate processing; Kim et al. (GoalKeeper) found light restrictions gave the best balance of experience and effectiveness; Lyngs et al. found asking intention before opening Facebook reduced daily time and visits; MindPhone found prompting users to reflect on what they plan to do *after* the phone reduced use more — summarised in [Haliburton et al. 2024](https://www.medien.ifi.lmu.de/pubdb/publications/pub/haliburton2024chi/haliburton2024chi.pdf) (primary papers not read).
- **[Evidence]** Lukoff et al., CHI 2021, "How the Design of YouTube Influences User Sense of Agency": survey of 120 US users found recommendations and autoplay mainly reduce sense of agency, while search and playlists support it; 13 co-design sessions found users with a specific intention prefer high-agency interfaces — [arXiv 2101.11778](https://arxiv.org/pdf/2101.11778).
- **[Evidence]** CHI EA '26 lab study, 2×2 within-subjects on TikTok "For You" feed (infinite vs paginated scroll × autoplay on/off): removing autoplay significantly increased self-reported agency; pagination had subtler effects (somewhat more control). It frames infinite scroll as removing natural stopping cues and chances for reflection — [iris.polito.it](https://iris.polito.it/retrieve/handle/11583/3008098/981734), DOI 10.1145/3772363.3798790 (snippet-level only).
- **[Evidence]** "Defeat the feed" (HT 2024) designed and evaluated alternatives to infinite scroll that offer natural exit points — [Utrecht University portal](https://research-portal.uu.nl/en/publications/defeat-the-feed-evaluating-interface-designs-to-support-users-in-/) (results not read).
- **[Evidence]** Monge Roffarello, Lukoff & De Russis, CHI 2023: review of 43 papers defining 11 "attention capture deceptive/damaging patterns" (examples include infinite scroll, casino-style pull-to-refresh, never-ending autoplay, "time fog") that exploit cognitive biases to keep people longer than intended, causing loss of time/control and regret — [deceptive.design article](https://deceptive.design/articles/defining-and-identifying-attention-capture-deceptive-designs-in-digital-interfaces), [e-Lite news](https://elite.polito.it/news/2023/05/04/chi-attention-capture).

### Inferences
- The urge button flow should put a **single clear "I'm done, close" / "go back to my day" action** first and keep it one tap; the pause/breathing is the friction, not a wall. Evidence says the exit option is the active ingredient, and piling on extra screens (messages, questions) may dilute it.
- Generic messages don't work; if Enough shows copy in the pause, make it user-chosen or tied to their own morning intention (consistent with Lyngs/MindPhone).
- Expect users to "take breaks" from the app; design re-entry without judgement ("Welcome back.") since the CHI 2024 data shows people return and recover.
- Every list in Enough (news edition, quote deck, reads) should have a visible end; no autoplay for the video, no "next video". This is directly supported by the agency evidence.
- Log choice + seconds paused (already a project rule) mirrors the one sec metrics (dismiss rate, attempts), so Enough could show the user their own dismiss rate privately, framed neutrally.

### Gaps
- Exact percent-dismiss figures for breathing vs plain delay are not separated in any study found.
- CHI EA '26 and "Defeat the feed" effect sizes not verified from full text.

## 3. Peak-end rule and completion moments without rewards

### Takeaway
The peak-end effect on retrospective evaluation is large and robust, and duration barely matters; so how Enough's session ends (and its best moment) will shape how the day is remembered more than session length. Nothing in the evidence requires confetti; it requires a clear, positive ending.

### Cited Findings
- **[Evidence]** Alaybek et al. (2022), *Organizational Behavior and Human Decision Processes*, meta-analysis of 174 effect sizes: peak-end effect on retrospective evaluations is large (r = 0.581, 95% CI 0.487–0.661), robust across boundary conditions, stronger than trend, variability, duration, beginning and trough effects, comparable to the overall mean; duration effect essentially nil (duration neglect) — [peeref listing](https://peeref.com/works/25070618), [OUCI](https://ouci.dntb.gov.ua/works/4NG6JZvl) (abstract/highlights only).
- **[Opinion]** The Dribbble psychology article recommends "provide exit points": invite users to leave at the peak of an experience, and show messages when tasks succeed — [Dribbble, Cabrera 2024](https://dribbble.com/resources/freelance/psychology-of-design).
- **[Opinion]** Readwise/Anki-style "you've hit zero" endings are valued by users — [mickmel.com](https://www.mickmel.com/readwise-at-the-end).

### Inferences
- Make the end screen ("That's enough for today.") a deliberate calm peak: a quiet summary of what was read/recalled, the evening check-in, and a single action that leaves the app (close / set tomorrow's reminder), not a button into more content.
- Put the "peak" (e.g. the best quote, or the user's own saved highlight) close to the end, since end and peak dominate memory.
- Because duration is neglected in memory, a shorter session doesn't cost perceived value; supports keeping the session at 15–20 minutes.

### Gaps
- No peer-reviewed study found comparing reward/confetti completion screens against calm completion screens in wellbeing apps.

## 4. The two Dribbble articles, and principle-by-principle mapping

### Takeaway
Both Dribbble pieces are unsourced opinion (no studies cited). The psychology article lists 15 principles, several of which (investment loops, Zeigarnik "invite users to explore more", curiosity gap, social proof) are engagement tactics that are dark patterns in Enough's context; Hick, cognitive load, progressive disclosure, mental models, exit points and peak-end help. The colour article is generic (limited palette, emotion associations, hierarchy) and does not cover contrast ratios or dark mode.

### Cited Findings: "The Psychology of Design: 15 Principles" (Maximiliano Cabrera, Dribbble, updated 11 Mar 2024)
- Structure: four stages (Information, Significance, Time, Memory) and 15 principles; **no formal sources cited**; only stat is Miller's 7±2 — [Dribbble](https://dribbble.com/resources/freelance/psychology-of-design).
- Principles and its tips: Hick's Law (break tasks into small steps); Priming; Cognitive Load (remove repetition, familiar cues); Progressive Disclosure; Aesthetic-Usability Effect (buttons look like buttons); Social Proof (show early); Curiosity Gap (engaging titles); Mental Models; Miller's Law (chunk, but don't treat 7 as a rigid limit); Investment Loops (trigger, action, reward, investment; "reward actions such as purchases or referrals"); Commitment & Consistency (small first ask); Provide Exit Points (leave at the peak; but also suggests "a queuing system" like YouTube/Netflix); Peak-End Rule ("celebrate" finishing critical tasks); Zeigarnik Effect ("invite users to explore more content", progress indicators to encourage completion); Storytelling — [Dribbble](https://dribbble.com/resources/freelance/psychology-of-design).
- The article does **not** cover Fitts's Law, Jakob's Law or Gestalt principles, despite those being in the brief.

### Cited Findings: "Choosing Colors for Mobile App Design" (Renee Fleck, Dribbble, updated 11 Mar 2024)
- Five principles: match colours to intended emotion (blue trust/calm, red urgency/alert, orange fun/action, yellow optimism/attention, green wealth; associations are cultural); check competitors in app stores; colour as the "fourth C" alongside consistency, clarity, content; start with basics (hierarchy, primary/secondary, surface/background; lean minimal, reserve bold colour for distinct functions); break rules only with good reason. Recommends a limited palette (two or three colours). No statistics; does not discuss 60-30-10, WCAG contrast or dark mode; accessibility only mentioned in passing — [Dribbble](https://dribbble.com/resources/education/choose-colors-mobile-app-design).

### Mapping to Enough (helps vs dark pattern here)
| Principle | Verdict for Enough | Basis |
|---|---|---|
| Hick's Law | Helps: one primary action, few choices on home and urge screens | Dribbble article; one sec finding that simpler interventions work better ([PMC9974409](https://pmc.ncbi.nlm.nih.gov/articles/PMC9974409)) |
| Cognitive load / Miller (chunking) | Helps: short plan list, chunked reads | Dribbble article |
| Progressive disclosure | Helps: hide settings, library depth, stats until wanted | Dribbble article |
| Mental models / Jakob's Law | Helps: use standard Android patterns (back, bottom sheet) | Inference; Jakob's Law not in either source |
| Fitts's Law | Helps: big primary target in reach | Inference; see section 6 |
| Gestalt (proximity, grouping) | Helps: group today's items visually | Inference; not in either source |
| Aesthetic-usability | Helps, neutral | Dribbble article |
| Commitment & consistency | Helps if used for a small first step in onboarding; dark if used to escalate commitment for retention | Inference |
| Exit points | Helps strongly: core of Enough's end screen. Reject the article's "queuing system" tip (that is autoplay/next-item) | Dribbble; Lukoff 2021 agency evidence ([arXiv](https://arxiv.org/pdf/2101.11778)) |
| Peak-end | Helps: calm, clear ending. Reject "celebrate" if it means confetti | Alaybek 2022 ([peeref](https://peeref.com/works/25070618)); CLAUDE.md rules |
| Zeigarnik effect | Dark pattern here as written ("invite users to explore more", completion pressure). Use only to *close* loops (show the day as done), never to open new ones | Inference; open loops keep users longer than intended, which is the harm described by [Monge Roffarello et al. 2023](https://deceptive.design/articles/defining-and-identifying-attention-capture-deceptive-designs-in-digital-interfaces) |
| Investment loops (Hooked model) | Dark pattern here: trigger-action-reward-investment is the habit-engine Enough replaces | Dribbble describes it as habit-forming; ACDP typology ([deceptive.design](https://deceptive.design/articles/defining-and-identifying-attention-capture-deceptive-designs-in-digital-interfaces)) |
| Intermittent/variable reinforcement | Dark pattern: "casino pull-to-refresh" is a listed ACDP | [deceptive.design](https://deceptive.design/articles/defining-and-identifying-attention-capture-deceptive-designs-in-digital-interfaces) |
| Curiosity gap | Mostly dark here (clickbait titles pull into more content); acceptable only inside the fixed set (e.g. a read's honest teaser) | Inference |
| Social proof | Not applicable / avoid: no social layer, no counts | CLAUDE.md (no sharing, no leaderboards) |
| Loss aversion (streak loss, "don't lose progress") | Dark pattern: banned by project rules | CLAUDE.md; inference |
| Priming | Helps if used for calm (morning intention primes the day); avoid priming urgency | Inference |
| Colour: emotion mapping | Helps with caution: avoid red/urgent colours on progress (already a project rule); reserve the accent for actions (consistent with the "orange only for actions" recent commit) | Dribbble colour article |

### Inferences
- Treat the psychology article as a vocabulary list, not a playbook: roughly a third of its tips are engagement-maximising and conflict with Enough's constraints.
- The colour article adds little beyond "limited palette, colour for hierarchy, reserve bold colour for actions"; Enough's `ui/tokens.ts` already embodies that. Contrast/WCAG must come from other sources.

### Gaps
- Center for Humane Technology materials and Gray et al. / Mathur et al. dark-pattern taxonomies were not fetched in this pass; only the Monge Roffarello ACDP typology (via deceptive.design) is sourced. The full list of 11 ACDPs was not confirmed.

## 5. Onboarding best practice for wellbeing apps

### Takeaway
Consistent platform guidance: keep onboarding short and skippable, deliver value first, and ask for permissions (notably Android 13+ notifications) in context, at the moment the feature needs it. Hard numbers on onboarding length were not found from reliable sources.

### Cited Findings
- **[Official]** Android design guidance describes permission priming (asking at the time of need) and advises allowing users to skip long onboarding steps — [Android Developers: Onboarding pattern](https://developer.android.com/design/ui/mobile/guides/patterns/onboarding).
- **[Official]** Android 13 (API 33)+ requires the runtime `POST_NOTIFICATIONS` permission (opt-in model); the docs have a "Request the permission in context" section with an "Enable Notifications" button example — [Android Developers: Notification runtime permission](https://developer.android.com/develop/ui/views/notifications/notification-permission), [Android 13 changes](https://developer.android.com/about/versions/13/changes/notification-permission).
- **[Official]** Android Developers blog: when an app creates its first notification channel while showing a visible activity, the prompt appears; "in-context" varies per app; verify notifications are enabled before sending — [Android Developers Medium](https://medium.com/androiddevelopers/top-tips-for-adopting-androids-notification-permission-bf69afd677b8).
- **[Opinion]** Apple HIG (quoted secondhand): give people time to enjoy the app before asking for permissions — not verified on Apple's site; via [Speaker Deck](https://speakerdeck.com/simplememo/solo-ios-growth-diary-vol-10-onboarding-zero-the-0-tap-first-write-principle).
- **[Opinion/weak data]** Headspace onboarding tweaks increased first-session starts but not week-two retention — [raw.studio](https://raw.studio/blog/how-headspace-designs-for-mindfulness/); Headspace put a simple breathing exercise first on the home screen — [Substack](https://kristenberman.substack.com/p/what-design-teams-can-learn-from).

### Inferences
- Enough onboarding: 2–3 screens max (what this is, what "enough" means, pick reminder time), then straight into the first session. Ask notification permission on the reminder-time step only when the user turns the reminder on, with a clear "Not now" that does not re-nag.
- Personalisation that matters for a finite app: preferred session time, whether to include news/video. Avoid long quizzes whose purpose is investment (sunk cost).

### Gaps
- NN/g "Mobile-App Onboarding: An Analysis of Components and Techniques" not read. Opt-in-rate statistics (e.g. "40% lower for upfront requests") appeared only on vendor blogs with no primary source; excluded.

## 6. Thumb-zone / reachability for one-handed use

### Takeaway
Hoober's field observations (pre-2020) show most touches are thumb-driven and many people hold phones one-handed, but grips shift constantly and Hoober himself has called the rigid green/yellow/red "thumb zone" chart wrong. Put the primary action low and large, but do not treat the top of the screen as unreachable.

### Cited Findings
- **[Evidence] (pre-2020)** Hoober, 2013: 1,333 observations in public (Nov 2012–Jan 2013), 780 touching the screen; 49% one-handed; grips include one-handed, cradling and two-handed; thumbs drive about 75% of interactions — [UXmatters](https://uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php).
- **[Opinion]** Hoober later said the classic thumb-zone heat map is too rigid / wrong (4ourth Mobile, 2022) — reported via search; primary post not read. See also [Smashing Magazine 2020, one-hand usage](https://smashingmagazine.com/2020/02/design-mobile-apps-one-hand-usage/).

### Inferences
- Place the "Start" / next item and the urge button in the lower half, full-width, well above 48 dp; keep secondary/rare controls (settings, library) at the top or in a menu. Ensure everything still works with TalkBack order and large text.

### Gaps
- No 2020–2026 large-sample study of grip on modern 6"+ Android phones found; Hoober's 2022 critique not read directly.
