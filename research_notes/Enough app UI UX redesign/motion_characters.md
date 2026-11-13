# Motion, scroll/3D/parallax animation and mascot characters for Enough

Scope: when motion, 3D and characters help or hurt a calm, non-gamified, anti-doom-scroll Android app (Expo / React Native, Pixel 7), and what that means for a motion system and a yes/no on a mascot. Researched 2026-11-13. Source quality varies a lot. Vendor and first-party claims are marked as such. Older sources are marked with their year.

## 1. How leading apps use motion and characters (Headspace, Duolingo, Finch, Calm, Opal, Strava)

### Takeaway
The apps that lean hardest on characters and rich animation (Duolingo, Finch, Opal) use them mainly as engagement and reward machinery: chests, gems, pets and streak pressure. Headspace is the closest model for a calm app. It uses illustration to make a stigmatised subject feel welcoming, and it moved away from "cute" characters after feedback that the brand felt childish. I found no first-party design write-ups for Calm or Strava motion.

### Cited Findings
- **Duolingo, Rive for rewards first.** Duolingo first used Rive for reward animations "like a chest shaking and gems jumping out". It later used Rive for character lip-sync, "as its focus on animation and gamification grew". This is a vendor blog dated 25 July 2024. — [Rive blog: Creative technologists, Duolingo's solution to the designer-to-developer handoff](https://rive.app/blog/creative-technologists-duolingo-s-solution-to-the-designer-to-developer-handoff)
- **Duolingo frames animation as a competitive need.** Its associate creative director of animation says apps "need more delight to compete with gamified apps". The company has a dedicated pod of "creative technologists" who build Rive state machines between animators and engineers. Senior studio manager: "It's at a saturation point where we need people fully dedicated to Rive." — [Rive blog, 2024](https://rive.app/blog/creative-technologists-duolingo-s-solution-to-the-designer-to-developer-handoff)
- **Duolingo character architecture.** Each character has animation states for its general poses in a lesson, plus a separate state machine for its mouth (visemes) that runs alongside the body. The approach holds up with 20+ mouth shapes. This comes from Duolingo's own blog, read via search snippet only, not the full page. — [Duolingo blog: World character visemes](https://blog.duolingo.com/world-character-visemes)
- **Duolingo has also turned a character (Lily) into an AI video-call partner built in Rive.** Vendor post, title and snippet only. — [Rive blog: Duolingo's AI-powered video call brings Lily to life](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)
- **Headspace moved away from "cute".** Illustrator Karen Hong (joined 2017) said the earlier characters were "cute but felt limiting", and feedback described the brand as "childish and cartoony". Headspace moved to a more vibrant, simplified style meant to appeal to all ages. She says illustration makes the brand feel welcoming to beginners, given the stigma around mental health, and calls it "the foundation of our brand". The interview is undated. — [Blush: Karen Hong on Headspace illustrations](https://blush.design/blog/post/headspace-mindfulness-app)
- **Headspace character rules (third-party case study).** The characters are deliberately ambiguous, come in many shapes, sizes and colour combinations, and have no sharp edges: curved and free-flowing. — [Raw.studio case study](https://raw.studio/?p=1771)
- **Headspace illustration in its own team's words.** Illustrator Anna Charity says illustration and animation became central to the brand, and that characters and storytelling broke down the barriers of a tough subject "in a light-hearted but sensitive way". Dribbble interview from 2017, an older source, read via snippet. — [Dribbble: Team timeout, Headspace](https://dribbble.com/stories/2017/06/21/team-timeout-headspace)
- **Opal uses a gem as its progress object.** The home-screen gem was inspired by real opal mining. The team imagined it growing "brighter, more vibrant, and more intricate" as your journey continues. Apple's Screen Time API sandbox ruled out rich animation on that screen. First-party blog, via snippet. — [Opal blog: The milestone reveal moment](https://opal.so/blog/the-milestone-reveal-moment)
- **Opal uses rewards and red for bad states.** Its gem colour shows focus quality: green for productive or offline time, red for distracting apps. Milestone gems include "Driven Gem" (10 hours of focus) and "Committed Gem" (5 days). A 3D iridescent "First Gem" unlock appears right after you subscribe, which a third-party library describes as positive reinforcement. Gem colours come from [Opal blog: New home screen](https://www.opal.so/blog/introducing-the-new-opal-home-screen-track-your-screen-time-and-improve-your-focus); milestone screens from [Screens Design: Opal showcase](https://screensdesign.com/showcase/opal-screen-time-control)
- **Finch is a Tamagotchi-style pet.** A student design critique (Pratt, 2025) says the app can overwhelm users whose goal is to "start self-care quickly", and that users who can't afford upgrades get only "partial care". — [Pratt IxD critique, 2025](https://ixd.prattsi.org/2025/09/design-critique-finch-ios-app-2/)
- **Finch and guilt, anecdotal.** A medical-student reviewer felt some guilt when the pet's notifications arrived after they had stopped using the app, though it faded. — [IU School of Medicine wellness blog](https://geneticslab.medicine.iu.edu/blogs/md-student-news/wellness-corner-a-digital-pet-is-your-self-care-best-friend). A Vocal critique (opinion) says the emphasis on daily completion may make users who miss days feel guilt or shame. — [Vocal: The curiosity of the Finch app](https://vocal.media/critique/the-criousity-of-the-finch-app)
- **Finch is drifting toward cosmetics.** An app-review aggregator reports users saying mood tracking and other core features have become less prominent than cosmetic shops and micropet collections. Low-quality source. — [Kimola report on Finch reviews](https://kimola.com/reports/transform-your-self-care-routine-with-finch-app-insights-app-store-us-155384)

### Inferences
- In these apps, character animation is tied to a reward economy: chests, gems, pet upkeep, unlocks. Enough's rules ban coins, XP, levels and confetti, which removes most of what these characters are for.
- Headspace is the most transferable model: soft, curved, ambiguous illustration used to welcome, not to reward or scold. Its explicit retreat from "cute and cartoony" is a direct warning for a mascot in a product for one adult.
- Opal shows the trap Enough already rules out: a growing reward object, collectible badges, and red for bad states.

### Gaps
- No first-party Headspace design-system or motion post found. The details come from an interview and third-party analysis.
- No first-party Calm or Strava motion or character write-up found in this pass. Strava has no mascot as far as I could confirm, and I did not research it.
- No peer-reviewed study of Finch was found, in JMIR, CHI or elsewhere. A blog mentions a "nine-month diary study" of a gamified virtual-pet self-care app, but names no authors or venue, so it is unverified and should not be cited.

## 2. Evidence on mascots and characters: engagement, trust, childishness, guilt

### Takeaway
The evidence that anthropomorphism builds trust is mixed: positive in some chatbot and health-agent studies, null in a large meta-analysis and a controlled automation experiment. The best-known mascot, Duolingo's owl, gets its pull from guilt and streak pressure. That is the mechanism Enough's rules forbid. For a single adult user and an anti-addictive product, a character adds risk (guilt, childishness, a reason to come back) and no evidenced benefit.

### Cited Findings
- **Chatbot meta-analysis (Nov 2023).** Chatbot anthropomorphism is positively associated with customer satisfaction, mediated by enjoyment, attitude and trust. Service context, read via abstract snippet. — [ResearchGate: A meta-analysis of the effect of chatbot anthropomorphism on the customer journey](https://www.researchgate.net/publication/375634058_A_meta-analysis_of_the_effect_of_chatbot_anthropomorphism_on_the_customer_journey)
- **Health-care conversational agents (JMIR 2023).** In a within-subject web experiment, anthropomorphic cues raised perceived social presence and trust, and trust predicted disclosure and continued use. — [JMIR 2023;25:e44479](https://www.jmir.org/2023/1/e44479/citations)
- **Null result, automation (Applied Ergonomics 2023).** "Simple manipulations of anthropomorphism fail to induce perceptions of humanness or improve trust in an automated agent." — [ScienceDirect](https://www.sciencedirect.com/science/article/pii/S0003687023000650)
- **Null result, meta-analysis (2023).** Across 66 articles, 70 effect sizes and 5,903 participants, anthropomorphic interfaces did not significantly improve trust in autonomous vehicles (SMD = 0.04). This finding came from a search snippet. I could not confirm the paper's URL in this pass, so treat it as needing verification before citing.
- **Duolingo leans into guilt.** Business Insider reports that Duolingo's notifications grew blunter, and that the company leaned into the owl's sassy, guilt-tripping persona after the 2017 "evil owl" meme. It says Duolingo insists these notifications work. The same piece notes research showing guilt and shame in advertising can trigger defensive responses (a 2010 study of anti-drinking ads, an older source in a different domain). — [Business Insider NL](https://businessinsider.nl/duolingo-is-mean-whiny-and-annoying-gen-z-loves-it/)
- **Unverified engagement figures.** A growth-analysis site claims adding Duo to notifications raised daily active users by 5% (attributed to StriveCloud). It also mentions a Brazilian HCI symposium paper criticising Duolingo's manipulative patterns toward children: excessive notifications and emotionally charged visuals. Both are second-hand and I did not verify them. — [JTBD UX: How Duolingo engineered 50 million daily users, and the backlash](https://jtbdux-protocol.pages.dev/adoption-and-behavior/behavior-design-patterns/how-duolingo-engineered-50-million-daily-users-and-the-backlash-that-came-with-it)
- **Opinion pieces.** A university opinion column, "Guilt-tripped by an owl", appears in TU Eindhoven's Cursor. The page returned 403, so its content is unread. — [Cursor TU/e](https://cursor.tue.nl/en/opinion/alain-starke/guilt-tripped-by-an-owl)
- **Childishness.** Headspace's illustrator reports that feedback called the earlier cute characters "childish and cartoony", which led to a restyle. — [Blush](https://blush.design/blog/post/headspace-mindfulness-app)

### Inferences
- A mascot conflicts with a non-gamified, anti-addictive product when it:
  - expresses feelings about your behaviour (sad when you skip, happy when you return), which is guilt or reward by another name;
  - needs upkeep (a pet to feed);
  - appears in notifications;
  - grows or unlocks with use.
- Enough already bans guilt copy, re-nags and streak resets, and each of these mascot patterns would reintroduce one of them.
- The trust benefits in the literature come from conversational agents that talk to you. Enough has no conversation, so those findings barely transfer.
- Recommendation for the report writer, based on the evidence above: no mascot. If any figure is wanted, use non-anthropomorphic, emotionally neutral illustration in the Headspace style: an ambient sun or horizon motif tied to the existing sun logo, which never reacts to what you did or didn't do.

### Gaps
- No peer-reviewed study found on mascots in wellbeing apps specifically, or on "perceived childishness" of mascots among adult users.
- The autonomous-vehicle meta-analysis needs its primary URL confirmed.
- No independent data on Duolingo's notification and guilt effects. The figures are company-reported or second-hand.

## 3. Motion principles for calm UI: durations, easing, Material 3, "one orchestrated moment"

### Takeaway
Short, eased, purposeful motion: about 100 ms for feedback, 200 to 300 ms for screen changes, 400 ms as an upper bound. Ease-out for entrances, ease-in for exits, and the more frequent the animation, the shorter and subtler it should be. Material 3 Expressive now themes motion as spring physics. The exact token values could not be fetched and must be checked in the official docs.

### Cited Findings
- **Durations (NN/g, Laubheimer, 9 Feb 2020).**
  - Simple feedback such as toggles and checkboxes: about 100 ms.
  - Substantial changes such as a modal entering: 200 to 300 ms.
  - General range: 100 to 400 ms. Reserve 400 ms for big moves across large screens. At 500 ms, animations "start to feel like a drag".
  - Entrances should be slightly longer than exits, for example 300 ms in and 200 to 250 ms out.
  - Animations are far more often too long than too short. Use the shortest duration that isn't jarring.
  — [NN/g: Executing UX animations, duration and motion characteristics](https://www.nngroup.com/articles/animation-duration/)
- **Frequency and easing (NN/g 2020).** The more often you encounter an animation, the shorter and subtler it should be, because frequent long animations become annoying. Ease-out suits entrances. Ease-in suits exits but can feel unresponsive. Linear motion looks unnatural. NN/g also advises respecting reduce-motion and limiting parallax, scroll-jacking and flashing. — [NN/g](https://www.nngroup.com/articles/animation-duration/)
- **Material 3 Expressive motion (2025).** It adds a motion-physics system inside the Material theme: a MotionScheme with spring-based tokens, in "standard" and "expressive" presets. The Androidify sample app uses a themed motion token from it. — [Android Developers Blog: Androidify, building delightful UI with Compose (May 2025)](https://android-developers.googleblog.com/2025/05/androidify-building-delightful-ui-with-compose.html?hl=fr). Third-party pages say springs are defined by stiffness and damping instead of cubic-bezier curves, and that duration tokens remain for deterministic transitions. The sources conflict on whether enter, exit and shared-axis transitions also move to springs, so this needs checking against the official docs. — [besthub.dev summary](https://www.besthub.dev/articles/why-google-s-material-3-update-turns-motion-into-a-theme-it-s-not-about-the-bounce-9436fce4a345)

### Inferences
- For Enough, a calm motion system should:
  - keep feedback near 100 ms and screen transitions near 200 to 300 ms;
  - prefer the Material "standard" over the "expressive" spring preset, with no visible bounce;
  - use fades and small translations rather than large spatial moves.
- The "one orchestrated moment" idea fits Enough's finite session well. Spend the motion budget on one slow, considered transition into "That's enough for today." Everywhere else, use near-invisible functional motion. This is a design inference, not an evidenced finding. NN/g's frequency rule supports it, since the end screen is seen once a day and cards are seen many times.

### Gaps
- The m3.material.io pages (easing and duration tokens, transition patterns) and m2.material.io (the motion system) are JavaScript-rendered and returned no content. Do not quote exact cubic-bezier values, ms tokens, or container-transform, shared-axis and fade-through guidance from memory. They must be checked on the live Material site, per CLAUDE.md.
- No peer-reviewed study found that compares "one orchestrated moment" with scattered micro-animations.

## 4. Scroll-driven animation, parallax and 3D: accessibility, vestibular evidence, performance

### Takeaway
Parallax, scroll-jacking, large 3D zooms and full-screen wipes are the documented vestibular triggers. Opacity, colour and blur changes are not. WCAG 2.3.3 (AAA) says interaction-triggered motion must be disableable. On Android, "Remove animations" sets the animator duration scale to 0, and Reanimated honours the system setting by default. For animation runtimes, Rive outperformed Lottie in the one React Native benchmark found, but it is old and was run on an old device.

### Cited Findings
- **WCAG 2.3.3 Animation from Interactions (Level AAA).**
  - The rule: "Motion animation triggered by interaction can be disabled, unless the animation is essential."
  - The intent names "elements moving during scrolling or parallax backgrounds" as triggers of vestibular reactions: "dizziness, nausea and headaches", and in severe cases migraine and needing bed rest.
  - Colour, blur and opacity changes that don't alter apparent size, shape or position do not count as motion.
  - Sufficient techniques include C39 and SCR40 (prefers-reduced-motion) and a user preference that prevents animation.
  — [W3C Understanding SC 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- **Triggers (Val Head, A List Apart, 2015, updated 2020, an older source).**
  - Large-scale movement and full-screen wipes.
  - Large 3D zooms (iOS 7) "because of the amount of virtual space covered so quickly".
  - Exaggerated parallax, called "highly likely to be triggering".
  - Scroll-jacking, and motion running opposite to the scroll direction.
  - Auto-advancing carousels.
  - A small 3D-rotating button "probably won't cause trouble". Size and distance relative to the screen matter more than the motion type.
  - Safer alternatives: keep motion small, animate opacity, colour and blur, tie motion to scroll direction and speed, and give a global off switch.
  — [A List Apart: Designing safer web animation for motion sensitivity](https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity)
- **First-hand account.** A writer with a temporary vestibular disorder reports that parallax scrolling made them ill when other animations did not. — [A List Apart: Accessibility for vestibular disorders](https://alistapart.com/article/accessibility-for-vestibular/)
- **Prevalence figures conflict.** One source says about 8 million US adults have a chronic balance problem. Another says 69 million aged 40 or older. A third says 35% of adults over 40. None was checked against a primary source, so don't use them.
- **Android "Remove animations".** On a Pixel it sits under Accessibility > Color and motion. It is a global setting that sets the animator duration scale to 0, so Animator-based animations end immediately. Apps can read `Settings.Global.ANIMATOR_DURATION_SCALE`, which defaults to 1. — [Inclusive Android Apps #8: The problem of animations](https://buttondown.com/inclusive-android-apps/archive/inclusive-android-apps-8-the-problem-of-animations/); [dev.to: Android animations and reduced motion (Eevis Panula)](https://dev.to/eevajonnapanula/android-animations-and-reduced-motion-2em2)
- **React Native.** `AccessibilityInfo.isReduceMotionEnabled()` resolves to a boolean. The docs for the `reduceMotionChanged` event say it is true when reduce motion is on, "or when 'Transition Animation Scale' in 'Developer options' is 'Animation off'". The docs don't say which Android setting the method reads. — [React Native docs: AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo). A 2020-era issue reported that the "Remove animations" toggle alone did not make it return true. That is an old, single report, and it must be re-checked on the Pixel 7 dev build. — [Lightrun mirror of RN issue](https://lightrun.com/answers/facebook-react-native-android-remove-animations-setting-isnt-reflected-when-using-accessibilityinfo)
- **Reanimated.**
  - All animations default to `ReduceMotion.System`. When the device setting is on, `withTiming` and `withSpring` jump straight to their end value, and layout, entering, exiting and keyframe animations are skipped. `ReduceMotion.Always` and `ReduceMotion.Never` override this.
  - `useReducedMotion()` returns whether the setting was on when the app started, so a mid-session change may be missed. It can be used to swap animations, for example FadeIn instead of BounceIn.
  - The page does not say which Android setting it reads.
  — [Reanimated docs: Accessibility](https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/)
- **Rive vs Lottie benchmark (Callstack, Jan 2023, an older source; old Sony Xperia Z3; dev mode off).** Rive ran at about 60 FPS on both JS and UI threads, Lottie at about 17 FPS. Memory figures were mixed: Rive used less Java and native memory but more graphics memory, and its total was higher (276 MB vs 246 MB). The article's components don't add up to its totals. No CPU figures were given. — [Callstack: Lottie vs Rive](https://callstack.com/blog/lottie-vs-rive-optimizing-mobile-app-animation)
- **File size (vendor claims).** Rive says its files are often 10 to 15 times smaller than equivalent Lottie JSON, for example 240 KB to 16 KB. Comparisons with plain JSON rather than compressed .lottie overstate the gap. — [Rive: Rive as a Lottie alternative](https://rive.app/blog/rive-as-a-lottie-alternative)

### Inferences
- For Enough:
  - No parallax, no scroll-jacking, no 3D card flips or zooms that cover large areas, no scroll-linked hero effects.
  - If depth is wanted, use small elevation or shadow changes and opacity cross-fades, which WCAG does not count as motion.
  - When reduce motion is on, replace every movement with an instant change or a short opacity fade.
  - Because the RN and Reanimated detection of "Remove animations" is unverified on current Android, the app should be tested on the Pixel 7 with that toggle on. A belt-and-braces approach is to also offer an in-app "Reduce motion" setting, which matches WCAG's "Gx" user-preference technique.
- Rive or Lottie is only worth adding if there is a real illustrated or character animation. For simple fades and translations, Reanimated (likely already in an Expo SDK 57 app) is enough and adds no dependency. Check that the version supports the New Architecture.

### Gaps
- No peer-reviewed CHI or ASSETS user study on parallax or vestibular symptoms in mobile apps was found in this pass. The evidence is W3C guidance plus practitioner and first-hand accounts.
- No battery or energy measurements for animation runtimes on a Pixel 7 or similar were found. The Callstack numbers are FPS and memory only, from a 2014-era device.
- Not confirmed: whether `rive-react-native` or `lottie-react-native` supports the New Architecture and Expo SDK 57 today, or whether they honour the system reduce-motion setting automatically. Check their own docs before choosing either.

## 5. Breathing and completion animations in wellbeing apps

### Takeaway
Breath pacers are common. The research comparing visual, audio and haptic pacers is small and inconclusive, and the main distinction studied is fixed pacing versus HRV biofeedback. I found no evidence-based guidance on completion animations. For Enough, the constraints (no confetti, no completion sounds) point to a quiet, slow transition rather than a celebration.

### Cited Findings
- **Paced breathing vs HRV biofeedback.** A 2022 between-subjects study (n=28) compared paced breathing with HRV biofeedback outside a clinic. The difference is that biofeedback adapts to the user's data and paced breathing does not. — [Frontiers in Computer Science 2022](https://www.frontiersin.org/articles/10.3389/fcomp.2022.926649)
- **Pacer type and a game layer.** A 2021 study used a 2x2 design crossing breathing-guide type (biofeedback vs pacing) with game vs no game. Findings were not extracted in this pass. — [Frontiers in Digital Health 2021](https://www.frontiersin.org/journals/digital-health/articles/10.3389/fdgth.2021.760268/epub)
- **Visual vs audio pacers.** A 2014 Aalborg thesis (older, student work) compared visual, audio-visual and auditory pacers. Its one significant finding was a higher mean heart rate with the audio-visual pacer than the visual one, and the cause is unclear. — [AAU thesis PDF](https://projekter.aau.dk/projekter/files/202015903/Breath_Pacing_by_Auditory_and_Visual_Cues.pdf)
- **Apps.** Apps such as Sympathetic pair a visual pacer with sound and vibration cues. — [the5krunner, Oct 2026](https://the5krunner.com/2026/10/13/resonance-breathing-recovery-sympathetic/)

### Inferences
- A breathing animation is essential motion under WCAG 2.3.3, since the motion is the information. Under reduce motion it should still work, but through a non-moving channel: an opacity or colour pulse instead of scaling, plus optional haptics and an "in" / "out" text label. That keeps it usable for vestibular users.
- For the end-of-session moment: a single slow cross-fade or a gentle change in light (in keeping with the existing "Sunset" time-of-day tint) fits the evidence on frequency and vestibular safety better than any moving or celebratory animation. This is design judgement, not evidence.
- Enough has an urge button with a pause. If a breathing pacer is added there, fixed pacing is the simple, offline option. HRV biofeedback would need a sensor and is out of scope.

### Gaps
- No peer-reviewed evidence found on completion or celebration animations in wellbeing apps, or on whether they increase compulsive return.
- Optimal pacer shape, whether expanding circle, wave or bar, is not established in the sources found.
- Calm's and Headspace's breathing-animation design rationale was not found in first-party sources.
