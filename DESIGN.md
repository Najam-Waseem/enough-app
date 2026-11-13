# Design: Sunset

The design system Enough shipped with at v1.0 (13 November 2026). Values live in `ui/tokens.ts`; this file records what they are for. Research behind it: `reports/Enough app UI UX redesign.md`.

## Idea

A day that visibly moves and ends. Today's top card is tinted by the time of day and turns to night when the set is done; the day closes on "That's enough for today." Calm grounds, bold colour only for what you act on.

## Colour

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| bg | #F6F4F1 | #141210 | screen ground |
| surface | #FFFFFF | #1F1B18 | cards, rows, tab bar |
| text / text2 | #1F1A17 / #5E5650 | #F7F2EC / #B9AFA6 | body / quieter text |
| accent | #C2410C | #FF8A4C | buttons, selection, links only |
| accentContainer | #FFE6D9 | #3A2318 | icon tiles, tab pill |
| go | #167A4A | #5ED69A | done ticks (never red for progress) |
| error | #B23A1E | #FF9C80 | failures only |

Time-of-day card (`fields`): morning pale gold, afternoon pale teal, evening pale sunset; deep versions in dark mode; night navy #1B2747 with a gold ring once the day is done. Brand (logo and the sun): sun #FFC93C, sunset #FF7A45, sunInk #2E1E00.

Every text pairing was measured at 4.6:1 or better. Full-screen saturated colour and violet were tried and rejected as too bright.

## Type

- Bricolage Grotesque ExtraBold: headings, the day's quote, big numbers. SemiBold for several lines of display text in lists.
- Figtree: interface (Regular, Bold for buttons and labels).
- Newsreader: the reading serif, only where the reader chose Serif; Figtree is the reading sans.
- Scale (sp): quoteHero 28/34, quoteLong 22/28, stat 20/26, readerBody 18/29, ui 16/24, label 14/20, caption 12/16.

## Shape and layout

Radius: cards 28, rows 20, chips 24, buttons are pills (28). Touch targets 48 dp or more; main buttons 56. Today fits on one screen: the card, the steps, then the main button and "I want to scroll" low in thumb reach. Material-style tab bar with a pill behind the chosen icon; Ionicons, outline when idle, solid when chosen. No scroll bars.

## Character

One: the sun from the logo, shaded as a sphere. Its face follows the time of day (waking, bright, sleepy, asleep when done) and never reacts to what you did. It appears on Today, as the breathing circle on the urge pause, and on Done.

## Motion

Feedback 100 ms, in 250 ms, out 200 ms; the day turning to night on Done takes 1 s, the one slow moment. Buttons sink slightly when pressed; rows tip back in 3D; deck cards turn over in 3D. No parallax, no autoplay. Everything holds still with the phone's Remove animations setting or Settings > Reduce motion.
