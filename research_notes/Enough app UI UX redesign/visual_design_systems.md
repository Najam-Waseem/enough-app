# Visual design systems of calm, reading and digital-wellbeing apps (for the Enough redesign)

Research date: 2026-11-13. Most official brand pages are not public. Many hex values below come from third-party palette sites, and these are flagged. No hex value has been invented.

## Q1. Palettes, colour roles and proportions: Headspace, Calm, Opal, one sec, Finch, Readwise Reader, Kindle, Blinkist, Duolingo, Strava

### Takeaway
The pattern that recurs in apps with published rules is a neutral or dark ground with the saturated brand colour kept for actions and the logo. Blinkist says this outright ("Blinkist Green is reserved for important actions and special places (like CTAs and the logo)"). Opal pairs a dark, flat UI with one meaningful coloured object, the gem. Headspace (orange) and Strava (orange) are bright-orange brands, but only Strava publishes a hex value (#FC5200). Headspace's orange is reported differently by each third-party site.

### Cited Findings
**Headspace**
- No official public brand guide found. Third-party extracts disagree on the orange: #FF7E1D (Kombai, ColorFYI), #ffac1d with hover #e89610 (webdesignhot DESIGN.md), #f47d31 "Brand Orange" (Refero). Kombai and ColorFYI also list yellow #FFCD00/#FFCE00 and pink #FF9DCB. Kombai notes its values are "nearest-hex approximations from rendered blocks". All are inferred, not official. — [Kombai](https://kombai.com/examples/design-systems/headspace-kombai); [ColorFYI](https://colorfyi.com/brands/headspace/); [webdesignhot](https://www.webdesignhot.com/design.md/headspace/); [Refero](https://styles.refero.design/style/035a098b-5a27-48a3-8a3a-c68a698e3eab)
- Headspace's design system: colours used to be hard-coded, which produced "multiple hex variations and an inconsistent user experience". Colour, typography, spacing, sizing and radius are now Figma variables. There are two modes, light and dark, and the system grew into a multi-brand system after the Ginger merger (Headspace Care). Undated, probably late 2023 or later. — [Figma customer story](https://www.figma.com/customers/building-a-design-system-that-breathes-with-headspace/)
- The Figma story gives no hex values and says nothing about illustration. — same source

**Calm**
- No official Calm (meditation app) brand guide or rebrand case study found. Searches mostly return the UK charity CALM (Studio Output, 2021, "Obviously" typeface), which is a different organisation. — [Design Week](https://www.designweek.co.uk/issues/13-19-september-2021/studio-output-calm/)
- Aggregator claims, all unverified: Calm uses bespoke lettering for its wordmark, not a published typeface; the brand is built on blue; the app icon runs from sky blue to blue-violet. — [madegooddesigns](https://madegooddesigns.com/?p=24048); [webdesignhot Calm DESIGN.md](https://www.webdesignhot.com/api/design-md/calm-app.md)

**Opal (screen-time app, closest analogue to Enough)**
- The gem is the central visual element. It "grows brighter, more vibrant, and more intricate as your focus improves". On the home screen, green stands for productive or offline time and red for distracting apps. — [Opal blog: new home screen](https://opal.so/blog/introducing-the-new-opal-home-screen-track-your-screen-time-and-improve-your-focus)
- The partner brand kit bans the white logo on light backgrounds, glows and shadows, and gradients as backgrounds. The identity is dark and flat. — [Opal Partner Brand Kit](https://brandkit.opal.so)
- The design team describes the feel as "calming, mineral, organic and cool". Milestone screens put iridescent, multicoloured gems on black. — [Opal: Designing for Wellbeing](https://opal.so/blog/designing-for-wellbeing); [Opal: milestone reveal](https://opal.so/blog/the-milestone-reveal-moment)
- A third-party screen library shows dark onboarding, splash and account screens with a yellow accent icon. — [ScreensDesign](https://screensdesign.com/showcase/opal-screen-time-control)

**Finch**
- Only thin evidence: one student competitive analysis describes "soft, pastel colours such as light blue and mint green", "not too strong but not too light". Screens use single centred illustrations (a cracked egg) on white, with a recurring pet mascot. — [Notion comp analysis](https://jessicadonnan.notion.site/Comp-Analysis-Finch-3fb5b7aef92f4e66a345f22cf5b34c4f); [ScreensDesign onboarding](https://screensdesign.com/articles/finch-app-onboarding-design/)
- A Pratt IxD critique says Finch breaks progressive disclosure and uses animated feedback for goal completion. — [Pratt IxD 2024](https://ixd.prattsi.org/2024/09/design-critique-finch-ios-app)

**Readwise Reader**
- Themes: Crisp (default), Sepia, Soft, Slate, Ink and Night. Each has a light and a dark version that follows the mode, except Night, which stays dark in both, so the reading view can be dark while the rest of the app is light. Modes are light, dark and auto (follows the OS). — [Readwise docs: Appearance](https://docs.readwise.io/reader/docs/faqs/appearance)
- No official list of font choices found. A 2025 user thread complains about too few typeface and weight options (user commentary). — same search; thread unverified

**Kindle**
- Bookerly is a serif designed by Dalton Maag for Kindle devices and apps, introduced in 2015. It replaced Caecilia as the default. — [Wikipedia: Bookerly](https://en.wikipedia.com/wiki/Bookerly); [GeekWire 2015](https://www.geekwire.com/2015/amazons-new-paperwhite-introduces-exclusive-bookerly-font-and-new-typesetting-engine/)
- Amazon claims Bookerly, with its new typesetting engine, helps people read faster with less eyestrain. One outlet repeats an internal "about 2% easier on the eyes" figure. These are company claims, not independently tested (2015 material). — [iMore](https://www.imore.com/amazons-kindle-app-gets-new-font-and-better-layouts-easier-reading); [Macfilos critique](https://www.macfilos.com/2015/05/29/2015-5-29-kindle-gets-bookerly-finally-a-typeface-that-makes-reading-a-pleasure)
- Bookerly is not licensed for app use. — [EditionGuard](https://www.editionguard.com/?p=17548)

**Blinkist (best-documented role rules)**
- "Blinkist Green is reserved for important actions and special places (like CTAs and the logo). We avoid using Blinkist Green in less essential components and designs." — [Blinkist Brand Book](https://brandpad.io/blinkist-brand-book/)
- Approved backgrounds are pale mint grey, midnight blue and white. Hex values appear only in images or the PDF, not in the page text. — same
- "Remember: yellow and green never pass the contrast test on white/light backgrounds!" — same
- There are three named colour combinations: Sales (prompt action), Informative (engage or inform) and Warm (convey warm feelings), "instead of mixing tints randomly and using too many vivid colors together". — same
- Type: Cera Pro is the brand and UI voice. Blinkist Serif is for content (books, articles, quotes). Titles are Bold, body Regular, book titles Italic, quotes Italic. — same
- The rebrand (about 2021) won a German Design Award in brand identity. — [Blinkist magazine](https://www.blinkist.com/magazine/posts/meet-the-new-blinkist); [Koviljka Neskovic portfolio](https://koviljkaneskovic.cargo.site/Blinkist-2021)

**Duolingo**
- Feather Green #58CC02 (PMS 361 C, RGB 88/204/2) is "the core color of our brand". Mask Green is #89E219 and Eel is #4B4B4B. The official page design.duolingo.com/identity/color now redirects to blog.duolingo.com/hub/design/, so these values are taken from secondary copies of the official page. ColorFYI's claim that Macaw blue #1CB0F6 is primary is an outlier. — [brandpalettes](https://brandpalettes.com/duolingo-colors/); [Canny brand breakdown](https://www.canny-creative.com/brand-breakdown/brand/duolingo/); redirect observed at design.duolingo.com
- Duolingo has a custom typeface, Feather Bold. — [Creative Bloq](https://creativebloq.com/news/feather-bold)

**Strava**
- The official API guidelines (revised 29 Sep 2025) state "orange color #FC5200" for "View on Strava" links. Buttons come in orange and white, and logos in orange, white and black. — [Strava API Brand Guidelines](https://developers.strava.com/guidelines/)
- Palette sites list #FC4C02 ("Tangelo", PMS 1655 C). It does not appear on the official page. — [designpieces](https://www.designpieces.com/palette/strava-color-palette-hex-and-rgb/)

**one sec**
- I found no design or brand source for one sec's colour system. — Gap

### Inferences
- Blinkist's rule that the brand colour goes on CTAs and the logo only, plus Opal's single meaningful coloured object on a flat ground, together support Enough's current direction (warm neutral ground, orange on buttons only). It is a documented industry pattern, not an ad hoc compromise.
- Headspace and Strava show that orange reads as energetic, which fits the Duolingo/Strava half of the brief. Neither publishes a rule for full-screen orange. The user's "very bright" reaction matches Wilms & Oberfeld (Q3): large areas of high saturation and high brightness raise arousal.
- Opal uses green for good and red for distracting. Enough's rules forbid red for streak and progress states, so take Opal's single-object idea but not its red/green semantics.
- Blinkist's caution about yellow and green on white applies equally to orange text on a light ground. Bright oranges like #FC5200 are unlikely to reach 4.5:1 against white for body text. This is an inference; compute it before use. Use orange as a fill with dark or white on-colour text, and check that pairing too.

### Gaps
- No official hex values for Headspace or Calm. Calm's palette and type are unsourced.
- No source for one sec's visual design. Finch has only student or third-party descriptions.
- No source states colour proportions (for example 60-30-10) for any of these apps.
- Dark-mode palettes (actual hex values) for Headspace, Duolingo and Strava were not found.

## Q2. What the Dribbble article says ("How to Choose Colors for Mobile App Design (5 Principles)")

### Takeaway
The article is general and light on specifics: use a limited palette of 2 or 3 colours, match colour to emotion, check competitors, keep colour consistent with the brand, use colour for hierarchy, "favor minimalism, and reserve bold color variations for distinct functionality". It gives no hex values, no ratios, no contrast numbers and no dark-mode guidance.

### Cited Findings
All from [Dribbble, Renee Fleck, updated 11 Mar 2024](https://dribbble.com/resources/education/choose-colors-mobile-app-design):
- A limited palette of two or three colours is presented as a practice that has lasted. Even monochrome schemes use at least two shades.
- "Next to app functionality, color scheme is factor number two for effective UX." This is an opinion with no data cited.
- Principle 1, match the intended emotion. Associations listed: blue for trust, security, reliability; red for speed, energy, urgency; orange for fun, action; yellow for optimism, attention; black for high-tech, sleek; pink for feminine; green for wealth. It says "color associations are cultural". These associations are asserted with no studies in the text, so treat them as folklore (see Q3).
- Principle 2, check competitors' app-store icons, then stand out by being "easy on the eye" and adding dimensionality (for example neumorphic details).
- Principle 3, add colour as a "fourth C" to consistency, clarity and content, and fit it to the wider brand ecosystem.
- Principle 4, start with the basics. Use colour for hierarchy through contrast and continuance and for navigation paths. Cover primary and secondary colours, surfaces and backgrounds. "When in doubt, favor minimalism, and reserve bold color variations for distinct functionality."
- Principle 5, break rules only with good reason (example: criticism of Google's newer icons).
- It mentions adjusting colours for visually impaired users but gives no WCAG figures.

### Inferences
- "Reserve bold colour for distinct functionality" matches the Blinkist rule and Enough's current orange-on-buttons approach. The article supports a 2 or 3 colour system: warm neutral, orange action, and perhaps one calm secondary.
- The article's "orange = fun, action" fits using orange for the primary action. The evidence for it is weak, though, so don't treat it as a reason in its own right.

### Gaps
- The article does not cover dark mode, contrast ratios or proportions. Those must come from M3 and WCAG.

## Q3. Evidence on colour and calm/arousal, saturation, and dark mode for evening reading

### Takeaway
Good evidence shows arousal rises with saturation and brightness, and with hue going from blue/green toward red. Hue alone does not settle it, which supports a lower-saturation warm ground over a bright orange field. For reading, dark text on a light background is read better by people with normal vision (the positive-polarity advantage). The difference shrinks in bright ambient light, and users don't notice it. Blue-light filters such as Night Shift did not improve sleep in a 2021 RCT. What you do on the phone (stimulating activity) mattered more. So evening dark mode is a comfort and preference choice, not proven sleep hygiene.

### Cited Findings
- Wilms & Oberfeld, *Psychological Research* 2018 (online 2017), N = 62, hue, saturation and brightness varied factorially, colours viewed for 30 s, self-report plus skin conductance and heart rate. Higher saturation and brightness went with higher arousal, and arousal rose from blue and green to red. Valence was highest for saturated, bright colours. Effects "are not only determined by the hue of a color, as is often assumed, but by all the three color dimensions as well as their interactions". — [PubMed 28612080](https://pubmed.ncbi.nlm.nih.gov/28612080/); [author PDF](https://www.staff.uni-mainz.de/oberfeld/downloads/Wilms-Oberfeld2018_Article_ColorAndEmotionEffectsOfHueSat.pdf)
- A secondary summary says brightness raised arousal only when saturation was high. I did not check this against the full text. — [Wilms & Oberfeld search result, secondary summary](https://pubmed.ncbi.nlm.nih.gov/28612080/) (unverified)
- Piepenbrock, Mayr & Buchner, *Ergonomics* 2014: dark-on-light (positive polarity) gave smaller pupils and better proofreading performance. The display-luminance explanation is that a brighter screen constricts the pupil and reduces blur. The advantage holds regardless of age. — [Düsseldorf dissertation](https://docserv.uni-duesseldorf.de/servlets/DerivateServlet/Derivate-31413); [cogsci.nl summary](https://cogsci.nl/blog/is-bright-text-on-a-dark-background-a-good-idea)
- Some popular summaries add "26% fewer errors" figures. I could not confirm these against the paper, so don't use them. — [search note](https://webdesignerdepot.com/?p=9689)
- MIT AgeLab work (arXiv 2409.10841, 2024): ambient light changes the polarity effect, with no difference in bright light. Users did not report noticing any readability difference between modes. — [arXiv 2409.10841](https://arxiv.org/html/2409.10841v1)
- NN/g: positive polarity is better for normal vision. Dark mode may help some low-vision users, for example those with cataracts. — [NN/g: Dark Mode vs Light Mode](https://www.nngroup.com/articles/dark-mode/)
- Duraccio et al., *Sleep Health* 2021, N = 167, ages 18 to 24, seven nights in three arms: Night Shift on, Night Shift off, no phone. No sleep differences came from Night Shift. Among people already sleeping enough, no phone beat phone with Night Shift. The authors point to stimulating activity (social media, texting) raising arousal. Phone brightness was set to the lowest level. — [Duraccio 2021 PDF](https://gwern.net/doc/zeo/2021-duraccio.pdf); [New Atlas](https://newatlas.com/health-wellbeing/blue-light-filter-smartphone-night-shift-sleep-study/)
- A later study (Schmid et al.) reportedly reached a different conclusion, so evidence on screen tint and sleep is mixed. — [PainScience blog](https://www.painscience.com/blog/is-blue-light-evil.html) (secondary)

### Inferences
- Evidence-based: lowering the saturation and brightness of large coloured areas lowers arousal. A soft warm neutral ground with small saturated orange actions gives calm overall plus energy at the point of action, which matches the brief.
- Folklore: "blue calms, red alerts" as a hue-only rule (the Dribbble list). The data says saturation and brightness matter as much as hue.
- Default to light mode with dark text for daytime reading. Offer dark mode (follow the system) for evening comfort, but don't claim it helps sleep. The app's finite session, with no infinite feed, is the better-supported "evening" lever per Duraccio. Enough's no-therapeutic-claims rule also applies here.
- Readwise's "Night" reading theme pattern (dark reader inside a light app) is a useful option for the library reader.

### Gaps
- No peer-reviewed study found specifically on warm versus cool UI grounds for perceived calm in apps.
- Full-text effect sizes for Wilms & Oberfeld and Piepenbrock were not checked.

## Q4. Typography patterns: display versus reading faces, sizes, line lengths, comfortable reading on Android

### Takeaway
Reading-focused brands split type into a UI/voice sans and a content serif: Blinkist uses Cera Pro plus Blinkist Serif, Kindle uses Bookerly, Google Play Books uses Literata. Literata is free on Google Fonts, variable (weight and optical size), and the Play Books default, which makes it the obvious licensable reading face for an Android app. Bookerly cannot be licensed for apps.

### Cited Findings
- Blinkist: Cera Pro styles the brand voice and UI. Blinkist Serif styles content (books, articles, quotes). Quotes and book titles are italic. — [Blinkist Brand Book](https://brandpad.io/blinkist-brand-book/)
- Literata: designed by TypeTogether for Google, released 2015, the default in Google Play Books since version 3.4.5. Version 3 is variable with weight and optical-size axes, free on Google Fonts and GitHub. — [Wikipedia: Literata](https://en.wikipedia.org/wiki/Literata); [TypeTogether: Literata variable](https://type-together.com/literata-variable-release); [Google Fonts](https://fonts.google.com/specimen/Literata/about); [GitHub](https://github.com/googlefonts/literata)
- Bookerly (Dalton Maag, Kindle default since 2015) is for reading only, not licensed for production use. — [Wikipedia: Bookerly](https://en.wikipedia.com/wiki/Bookerly); [EditionGuard](https://www.editionguard.com/?p=17548)
- Duolingo uses a custom display face, Feather Bold, for brand energy. — [Creative Bloq](https://creativebloq.com/news/feather-bold)
- Calm reportedly uses bespoke wordmark lettering with no published UI type spec (unverified aggregator). — [madegooddesigns](https://madegooddesigns.com/?p=24048)
- M3 default type scale (font size/line height in sp), from the Android docs: displayLarge 57/64, displayMedium 45/52, displaySmall 36/44, headlineLarge 32/40, headlineMedium 28/36, headlineSmall 24/32, titleLarge 22/28, titleMedium 16/24 Medium, titleSmall 14/20 Medium, bodyLarge 16/24, bodyMedium 14/20, bodySmall 12/16, labelLarge 14/20 Medium, labelMedium 12/16, labelSmall 11/16. "Your product will likely not need all 15 default styles"; the Reply sample uses five. — [Android Developers: Material 3 in Compose](https://developer.android.com/develop/ui/compose/designsystems/material3)
- Readwise Reader lets readers choose themes. Its font choices are reportedly limited (user complaint). — [Readwise docs](https://docs.readwise.io/reader/docs/faqs/appearance)

### Inferences
- Enough could pair a rounded or humanist sans for UI and display (warmth and energy, as with Headspace, Duolingo and Cera Pro) with Literata for quotes and reads (the Blinkist split). Both should scale in sp. Literata's optical-size axis would need checking in React Native: variable-font axis support in RN/Expo is unverified, so it may need static instances.
- M3 bodyLarge 16/24 sp is a floor for the reader. Long-form reading apps usually go larger and let the user pick a size. Enough already has text-size settings (commit a741e24).

### Gaps
- I found no sourced, current guidance on ideal line length (characters per line) for mobile reading in this session. The common 45 to 75 character rule (Bringhurst) was not fetched, so treat it as unsourced here.
- No source for Headspace's UI typeface, or Opal's.

## Q5. Material Design 3 guidance: tonal palettes, dynamic colour, colour roles, dark theme

### Takeaway
M3 builds a scheme from five key colours, each expanded into a 13-tone tonal palette. Roles (primary, secondary, tertiary, surface variants and their on-colours) are paired to guarantee contrast. Elevation in dark themes is a tonal overlay taken from primary rather than a shadow. Dynamic colour (Android 12+) derives the scheme from the wallpaper. An app with a strong brand like Enough can skip dynamic colour and use a Theme Builder scheme from its own source colour.

### Cited Findings
All from [Android Developers: Material Design 3 in Compose](https://developer.android.com/develop/ui/compose/designsystems/material3) unless noted (m3.material.io pages are JavaScript-rendered and did not return content):
- "The foundation of a color scheme is the set of five key colors. Each of these colors relate to a tonal palette of 13 tones."
- Roles: primary is "used for main components like prominent buttons, active states, and the tint of elevated surfaces". Secondary is for "less prominent components... such as filter chips". Tertiary is for "contrasting accents that can be used to balance primary and secondary colors or bring enhanced attention to an element".
- Pairing rule: "Use on-primary on top of primary, and on-primary-container on top of primary-container, and the same for other accent and neutral colors to provide accessible contrast." The docs show tertiaryContainer with primaryContainer text as a failing example.
- "Dynamic color is designed to meet accessibility standards for color contrast. The system of tonal palettes is critical to making any color scheme accessible by default."
- Emphasis comes from neutral pairs (surface with on-surface-variant, surface-variant with on-surface) and from font weight, not only from accent colour.
- Elevation: "Material 3 represents elevation mainly using tonal color overlays... Elevation overlays in dark themes have also changed to tonal color overlays... The overlay color comes from the primary color slot."
- Dynamic colour: "an algorithm derives custom colors from a user's wallpaper"; "available on Android 12 and above". If it's unavailable, fall back to a custom light or dark scheme. Use `isSystemInDarkTheme()` to follow the system.
- Material Theme Builder generates light and dark roles from a brand source colour. Example output: light primary 0xFF476810 with primaryContainer 0xFFC7F089; dark primary 0xFFACD370 with onPrimary 0xFF213600. The dark primary is a lighter tone of the same hue and onPrimary is a very dark tone. These are the Reply sample's values, not recommendations.
- Shape scale defaults in the sample: extraSmall 4, small 8, medium 12, large 16, extraLarge 24 dp.
- The current version is M3 Expressive ("research-backed updates to theming, components, motion, typography"), which complements Android 16.

### Inferences
- Enough can model `ui/tokens.ts` on M3 roles: primary as the orange action, onPrimary as the text on it, surface and surface-container levels as the warm neutral ground, and tertiary as an optional calm accent. Running an orange source through Material Theme Builder gives contrast-checked light and dark tones without inventing hex values. Use its output rather than hand-picking colours.
- The M3 dark-theme pattern (lighter, desaturated primary on dark surfaces, with tonal rather than shadow elevation) answers how to keep orange from glaring in dark mode: use a lighter, less saturated orange tone for primary in dark mode. This also matches the Wilms & Oberfeld finding on saturation.
- Skip dynamic colour. The user has specific palette preferences, and a wallpaper-derived scheme could bring back violet, which the user rejected.

### Gaps
- m3.material.io pages (colour roles, surface container tones, dark theme specifics, tone numbers per role) did not render. Exact tone mappings (for example primary at tone 40 in light and 80 in dark) were not confirmed this session.
- M3 Expressive's specific colour and type changes were not researched.
