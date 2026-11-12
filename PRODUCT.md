# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

Najam first: one person who wants to replace doom scrolling with something better, using the app on a Pixel 7, often in the evening and at the moments the urge to scroll hits. Others may install it later (confirmed 12 Nov 2026), so nothing should depend on being Najam.

## Product Purpose

Enough gives a short, finite daily session instead of an endless feed: a quote deck, a short read and a long read, spaced recall of what you kept, an optional news edition of five items and one 15 to 20 minute video. When the set is done, the day ends on "That's enough for today." Success is that opening Enough leaves you better off and done, not pulled into more.

## Positioning

A feed that ends. Everything is capped and fixed for the day: the same date gives the same set, nothing refreshes, and there is no next item. It should feel motivating and alive (confirmed 12 Nov 2026), not only quiet, while still stopping on purpose.

## Operating Context

Opened from the launcher or a daily reminder; used one-handed in short sessions; an "I want to scroll" button for urges, with a pause, breathing and a choice. Works offline; the network only refreshes quotes weekly, the news and the video feeds.

## Capabilities and Constraints

Expo SDK 57 (React Native 0.86), TypeScript, Expo Router, SQLite on the phone. Tabs: Today, Library, Saved, Settings. Screens for deck, reads, recall, journal, check-in, urge, breathing, news, watch, weekly review, books, onboarding. No accounts, no server, no analytics. Design tokens live in `ui/tokens.ts` and every screen takes colour, type, spacing and motion from there.

## Brand Commitments

Name: Enough (a working title). The "E." logo may be replaced (Najam, 12 Nov 2026). Voice: plain and direct, second person, short sentences, no exclamation marks, no guilt or therapeutic claims ("That's enough for today.", "Welcome back.").

## Evidence on Hand

Real content: 201 verified quotes from public-domain books with locators, 31 verbatim reads, five bundled books, check-in and journal prompts. No testimonials, users, metrics or press exist; do not invent them.

## Product Principles

1. Finite beats infinite: every list ends, nothing autoplays, the day closes on purpose.
2. Motivating, not addictive: energy comes from the content and a sense of progress, never from streak pressure, rewards or loss.
3. Respect attention: one clear next step per screen.
4. Honest content: unverified quotes are labelled; nothing is presented as more certain than it is.

## Accessibility & Inclusion

Touch targets at least 48 dp; text in sp and readable at 200% font scale; 4.5:1 contrast for text; respect the system reduce-motion setting; TalkBack labels on cards and the progress ring. No red for streak or progress states.
