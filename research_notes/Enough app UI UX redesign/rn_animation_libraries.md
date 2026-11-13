# React Native / Expo animation and graphics libraries for the Enough redesign

Research date: 2026-11-13. npm versions were read with `npm view` on 2026-11-13. "SDK 57 pin" means the value in the project's own `node_modules/expo/bundledNativeModules.json` (expo 57.0.32), which is what `npx expo install` installs.

Project baseline (from `package.json` and `node_modules`, 2026-11-13): expo ~57.0.32, react-native 0.86.3, react-native-reanimated 4.5.1, react-native-worklets 0.10.1, react-native-gesture-handler ~2.32.0, react-native-svg 15.15.4, react-native-webview 13.16.1. No Lottie, Rive, Skia, expo-gl or Filament installed.

Summary table (sources in sections below):

| Library | Latest on npm (2026-11-13) | SDK 57 pin | New Arch | Android size cost | Reduce-motion |
|---|---|---|---|---|---|
| react-native-reanimated | (installed 4.5.1; docs list 4.8.x) | 4.5.1 | Required (4.x is New Arch only) | Already in the app | Built in: `ReduceMotion.System` is the default for every animation; `useReducedMotion()` hook |
| lottie-react-native | 7.5.0 (8.0.0-rc.0 exists) | ~7.3.8 | 7.4+/7.5 require New Arch + RN 0.84+ | Not found (npm unpacked 295 KB JS package; native lottie-android AAR not measured) | No RN-level API found; lottie-android reads system animator scale in some paths |
| @rive-app/react-native | 0.5.14 | Not pinned by Expo | Built on Nitro Modules (JSI); New Arch not stated in docs | ~14.8 MB AAB / ~12.3 MB native libs (4 ABIs), third-party measurement | None documented; must be handled in app code |
| @shopify/react-native-skia | 2.14.0 | 2.6.2 | Peer deps reanimated >=4 and worklets >=0.7 (both New Arch only) | +41.3 MB release APK (all ABIs); ~4 MB per-device download | None of its own; drive it with Reanimated values |
| expo-gl + three + @react-three/fiber | expo-gl 58.0.4, three 0.187.0, r3f 9.8.2 | expo-gl ~57.0.3 | Not stated in r3f docs | Not found | None; app code |
| react-native-filament | 1.11.0 (2026-05-27) | Not pinned | "Supports old and new arch" | Not found (npm unpacked 343 MB) | None; app code |

## Reanimated 4 and react-native-worklets on Expo SDK 57

### Takeaway
Reanimated 4.5.1 with react-native-worklets 0.10.1 is what SDK 57 pins and what the project already has. It covers scroll-driven animation, layout animations, CSS-style keyframe animations and reduce-motion with no new dependency, and its reduce-motion handling is the strongest of any library here (on by default).

### Cited Findings
- Expo SDK 57 bumps react-native-reanimated 4.3 to 4.5, react-native-worklets 0.8 to 0.10, and gesture-handler 2.31 to 2.32; SDK 57 moves React Native 0.85 to 0.86 (released around 2026-06-29) — [Expo SDK 57 changelog](https://expo.dev/changelog/sdk-57); [releases.sh digest 2026-06-29](https://releases.sh/collections/frontend-frameworks/digest/2026-06-29)
- Expo's SDK 57 Reanimated page lists "Recommended version: 4.5.1"; install with `npx expo install react-native-reanimated react-native-worklets`; the Babel plugin is configured automatically by `babel-preset-expo`, "No additional configuration is required" — [Expo docs v57 Reanimated](https://docs.expo.dev/versions/v57.0.0/sdk/reanimated.md) (fetched 2026-11-13)
- SDK 57 `bundledNativeModules.json` pins `react-native-reanimated` 4.5.1 and `react-native-worklets` 0.10.1 — project file `node_modules/expo/bundledNativeModules.json` (expo 57.0.32, read 2026-11-13)
- Known Hermes V1 memory regression affecting apps that import reanimated or worklets, fixed in expo@57.0.9 (RN 0.86.2); expo@57.0.17 moves to RN 0.86.3. Project is on 57.0.32 / RN 0.86.3, so past the fix — [Expo SDK 57 changelog](https://expo.dev/changelog/sdk-57); [SWM blog on Worklets Bundle Mode and the Hermes V1 regression](https://hackathon.swmansion.com/blog/how-worklets-bundle-mode-accidentally-fixed-Hermes-v1-memory-regression/)
- "Reanimated 4 works only with the React Native New Architecture." Compatibility table: 4.5.x supports RN 0.83–0.86 with worklets 0.10.x/0.11.x; 4.6.x supports RN 0.83–0.87 with worklets 0.12.x; 4.7.x and 4.8.x support RN 0.86–0.88 with worklets 0.13.x/0.14.x — [Reanimated compatibility](https://docs.swmansion.com/react-native-reanimated/docs/guides/compatibility/) (fetched 2026-11-13)
- Scroll: `useScrollOffset(animatedRef, providedOffset?)` returns a `SharedValue<number>` tracking the offset of a ScrollView, FlatList or FlashList, auto-detecting direction; Android, iOS, Web supported — [useScrollOffset docs](https://docs.swmansion.com/react-native-reanimated/docs/scroll/useScrollOffset/) (4.x docs)
- CSS animations: `animationName` takes a keyframes object (`'0%'`–`'100%'`, `from`/`to`, or 0–1 numbers) with `animationDuration`; arrays run several animations; typed `CSSAnimationKeyframes`; react-native-svg components can be animated; Android, iOS, Web supported — [CSS animationName docs](https://docs.swmansion.com/react-native-reanimated/docs/css-animations/animation-name/)
- ReduceMotion: each animation's `reduceMotion` can be `ReduceMotion.System` (default for all animations; disabled when the device setting is on), `ReduceMotion.Always`, or `ReduceMotion.Never` — [Reanimated accessibility guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/)
- When reduced motion is active: `withSpring`/`withTiming` jump to `toValue`; `withDecay` returns current value; `withDelay` skips the delay; infinite or even-count reversed `withRepeat` does not start, otherwise runs once; `withSequence` only starts animations with reduced motion disabled — [Reanimated accessibility guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/)
- Layout animations under reduced motion: entering, keyframe and layout animations jump to their end state; exiting animations and shared transitions are omitted — [Reanimated accessibility guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/)
- `useReducedMotion()` returns whether reduced motion was enabled when the app started (not live) — [Reanimated accessibility guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/)
- React Native `AccessibilityInfo.isReduceMotionEnabled()` resolves a boolean; the `reduceMotionChanged` event fires when the toggle changes and is `true` when reduce motion is on "or when 'Transition Animation Scale' in 'Developer options' is 'Animation off'" — [React Native AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)

### Inferences
- A breathing animation should be `withRepeat(withTiming(...), -1, true)`: with `ReduceMotion.System` it simply does not start under reduce motion, which matches the project rule. The app still needs a static alternative (for example a text cue or a static ring) because the element will sit still.
- Because `useReducedMotion()` is read at start-up only, a live change mid-session needs `AccessibilityInfo.addEventListener('reduceMotionChanged', ...)` if the UI must swap variants (e.g. swap a Lottie/Rive file for a still).
- The CSS-animation docs page fetched does not describe reduce-motion behaviour for CSS animations; it should not be assumed they follow `ReduceMotion.System` until checked.
- Staying on 4.5.1 is right for SDK 57; 4.7/4.8 need worklets 0.13/0.14, which Expo SDK 57 does not pin.

### Gaps
- `useAnimatedScrollHandler`, `scrollTo` and interpolation examples were not on the fetched page; their 4.x API was not re-verified here.
- Whether CSS animations and CSS transitions honour `ReduceMotion` (and the prop name, if any) — not found on the fetched page.
- Which Android setting `isReduceMotionEnabled()` itself reads (docs only describe the event).

## Rive (@rive-app/react-native)

### Takeaway
The current Rive runtime is `@rive-app/react-native` 0.5.14, rebuilt on Nitro Modules and Rive's new native runtimes; the old `rive-react-native` (9.8.6) is legacy. It gives state machines and data binding, and very small files, but adds roughly 12–15 MB of native code on Android and has a tight Nitro version pin. No reduce-motion support is documented.

### Cited Findings
- `@rive-app/react-native` is the recommended runtime, "built on Nitro", replacing the legacy `rive-react-native`; requirements: RN 0.78+ (0.79+ recommended), Expo SDK 53+, Android SDK 24+, JDK 17+, Nitro Modules 0.35.10+ (0.36.2+ on RN 0.87+); install `@rive-app/react-native react-native-nitro-modules` — [Rive React Native docs](https://rive.app/docs/runtimes/react-native/react-native.md) (fetched 2026-11-13)
- v0.5 rebuilds the package on Rive's new native runtimes; deprecated file-loading methods throw in 0.5.0+; async-first API (async option from 0.4.18) — [Rive migration guide](https://rive.app/docs/runtimes/react-native/migration-guide)
- npm 2026-11-13: `@rive-app/react-native` 0.5.14 (modified 2026-11-12), MIT, peer `react-native-nitro-modules` ">=0.35.10 <0.37" and `@rive-app/canvas` ^2.39.0; latest `react-native-nitro-modules` is 0.37.2 — npm registry (`npm view`, 2026-11-13)
- Legacy `rive-react-native` latest 9.8.6 (modified 2026-10-15) — npm registry (2026-11-13)
- Data binding through `useViewModelInstance`, `useRiveNumber`, `useRiveTrigger` passed via `dataBind`; initial values set in `onInit`; a known issue where a state machine can settle with no active timeline, workaround `playIfNeeded()`; `frameRate` prop caps drawn frames, not animation speed; editor semantics exposed to VoiceOver on iOS (no Android/TalkBack mention); reduce motion not mentioned — [Rive React Native docs](https://rive.app/docs/runtimes/react-native/react-native.md)
- Margelo benchmark (2026-07-09, iPhone 13 mini, release build, Nitro 0.4.10 vs legacy 9.8.3): 24 views of a 2.9 MB file 29 ms vs 2716 ms; memory for 6x heavy file 112 MB vs 525 MB; data-bound write 6.3 µs vs 20.4 µs. iOS only, vendor-published — [Margelo blog](https://margelo.com/blog/rewriting-rive-react-native-with-nitro-modules)
- Android runtime cost: Rive adds about 14.8 MB to the AAB and about 12.3 MB of native libraries across four ABIs (Wikimedia measurement) — [Wikimedia Phabricator T433250](https://phabricator.wikimedia.org/T433250)
- File sizes: Rive claims files are often 10–15x smaller than equivalent Lottie JSON (example 240 KB Lottie vs 16 KB Rive) — [Rive blog](https://rive.app/blog/rive-as-a-lottie-alternative) (vendor); Callstack reports a case of 24.37 KB Lottie vs ~2 KB Rive — [Callstack](https://callstack.com/blog/lottie-vs-rive-optimizing-mobile-app-animation)

### Inferences
- Pitfall: `npm install react-native-nitro-modules` without a version would currently fetch 0.37.2, outside Rive's `<0.37` peer range; pin 0.36.x explicitly.
- Rive is not in Expo's SDK 57 pin list, so its compatibility with RN 0.86 rests on Rive's stated "RN 0.78+" floor, not on Expo testing. Check on a development build.
- For a sideloaded APK (no per-ABI split by Play), the ~12 MB native cost lands in full unless the build is limited to arm64-v8a (Pixel 7).
- Reduce motion must be done in app code: check `AccessibilityInfo` and either pause, show a still frame, or set a state-machine input.

### Gaps
- Licensing of the Rive editor and file export (the runtime is MIT on npm; editor plan terms not checked).
- Whether a config plugin exists or is needed for Expo (docs do not say; Nitro libraries normally autolink in a dev build).
- Android benchmarks for the Nitro runtime; New Architecture statement explicitly in Rive's docs.

## Lottie (lottie-react-native)

### Takeaway
Lottie is pinned by SDK 57 at ~7.3.8; the newer 7.4/7.5 line requires New Architecture and RN 0.84+, which this app meets. It is a low-friction choice for non-interactive illustrations, with a small JS package, but files are larger than Rive's and reduce-motion is not exposed at the React Native level.

### Cited Findings
- SDK 57 `bundledNativeModules.json` pins `lottie-react-native` ~7.3.8 — project file `node_modules/expo/bundledNativeModules.json` (read 2026-11-13)
- npm 2026-11-13: latest 7.5.0 (2026-08-22), 8.0.0-rc.0 also published 2026-08-22; 7.3.8 published 2026-05-14; peer deps react >=19.2, react-native >=0.84; Apache-2.0; unpacked 295 KB — npm registry (2026-11-13)
- iOS and Android "Requires React Native 0.84 or newer and the New Architecture"; older RN should use 7.3.x; `.lottie` (dotLottie) files need `lottie` added to Metro `assetExts`; Jest needs a mock via `moduleNameMapper` — [lottie-react-native README](https://github.com/lottie-react-native/lottie-react-native) (fetched 2026-11-13)
- dotLottie zips JSON and assets to cut file size — [LottieFiles blog](https://lottiefiles.com/blog/working-with-lottie-animations/lottiefiles-or-rive)
- lottie-android added "Respect disabled system animations (#1187)", reading `Settings.Global.ANIMATOR_DURATION_SCALE` in `LottieAnimationView` — [lottie-android commit](https://skia.googlesource.com/external/github.com/airbnb/lottie-android/+/423c336e8c30e063b0f8f233820f8ec8eaceafaa%5E%21/); Compose path respects the scale only via `animateLottieCompositionAsState` — [commit a226747d](https://android.googlesource.com/platform/external/lottie/+/a226747d)
- Android reports animator scale 0 when "Remove animations" is on — [DEV article on Android reduced motion](https://dev.to/eevajonnapanula/android-animations-and-reduced-motion-2em2)

### Inferences
- `npx expo install lottie-react-native` gives 7.3.8 (Expo-tested). 7.5.0 should also work on RN 0.86 per its peer range but is not Expo-tested for SDK 57.
- Do not rely on lottie-android's animator-scale handling: whether the current RN wrapper uses that code path, and whether Android's "Remove animations" toggle maps to it, is unverified. Gate `autoPlay` on `AccessibilityInfo` in app code.
- Lottie fits a one-off completion moment or a looping idle illustration; Rive fits a character that reacts to inputs (state machine).

### Gaps
- Android native size of lottie-android in an RN APK; no source found.
- Android performance comparison of Lottie vs Rive from a neutral source; only vendor/agency posts found.

## React Native Skia (@shopify/react-native-skia)

### Takeaway
Skia gives shaders (SkSL runtime effects), gradients, blur and pseudo-3D drawing, integrated with Reanimated 4. SDK 57 pins 2.6.2. Its cost is large for a sideloaded APK: +41.3 MB in a release APK with all ABIs.

### Cited Findings
- SDK 57 pins `@shopify/react-native-skia` 2.6.2 — project file `node_modules/expo/bundledNativeModules.json` (read 2026-11-13)
- npm 2026-11-13: latest 2.14.0 (2026-10-01), MIT, unpacked ~10.1 MB; peer deps react >=19.0, react-native >=0.78, react-native-worklets >=0.7.0, react-native-reanimated >=4.0.0 — npm registry (2026-11-13)
- Release APK grows by 41.3 MB after adding Skia; distributed download grows about 4 MB on an arm64 Android device, including ~220 KB of JS; install page lists iOS 6 MB / Android 4 MB / Web 2.9 MB — [Skia bundle size docs](https://shopify.github.io/react-native-skia/docs/getting-started/bundle-size) (via search snippet; page returned 503 on fetch 2026-11-13)

### Inferences
- Because Enough is a sideloaded APK, the 41.3 MB figure is the relevant one unless the build is restricted to arm64-v8a (then roughly the ~4 MB per-device figure applies; not measured here).
- Peer deps on Reanimated 4 and worklets mean Skia requires the New Architecture in practice.
- For a soft time-of-day tint, gradient or sunset glow, react-native-svg (already installed) plus Reanimated can likely do it without Skia; Skia earns its size only for shaders, blur or many-element canvases.

### Gaps
- Skia's own reduce-motion handling (none found; assume it follows whatever Reanimated values drive it).
- Android rendering backend details and battery/overdraw notes; installation page returned 404/503.

## 3D options: expo-gl + three.js / @react-three/fiber, and react-native-filament

### Takeaway
Both are heavy for "subtle 3D/parallax". R3F native needs expo-gl (WebGL2 over OpenGL ES); Filament is a native PBR renderer with its own worklets runtime that clashes in name and wiring with Reanimated 4's worklets. Neither documents reduce-motion. Parallax and tilt are better done with Reanimated transforms (`perspective`, `rotateX/Y`).

### Cited Findings
- npm 2026-11-13: expo-gl 58.0.4 (SDK 57 pin ~57.0.3), three 0.187.0, @react-three/fiber 9.8.2 with peers react ">=19 <19.4", three >=0.156, expo-gl >=11, expo-asset, expo-file-system, react-native >=0.78 — npm registry; project `bundledNativeModules.json`
- R3F React Native: install `expo-gl`, `three`, `@react-three/fiber`; import from `@react-three/fiber/native`; drei from `@react-three/drei/native`; Metro needs `glb`/`gltf` in `assetExts`; v9 pairs with React 19; New Architecture not mentioned — [R3F installation](https://r3f.docs.pmnd.rs/getting-started/installation)
- Filament: MIT, "Supports old and new arch", glb only, GPU via Metal / OpenGL / Vulkan, rendering on separate threads, bullet3 physics, "battle tested", "provided as is" — [react-native-filament README](https://github.com/margelo/react-native-filament)
- npm 2026-11-13: react-native-filament 1.11.0 (2026-05-27; previous 1.9.0 on 2025-10-28), peer `react-native-worklets-core` >=1.3.2, unpacked ~343 MB — npm registry
- Filament uses `react-native-worklets-core`, a separate library from Reanimated; Reanimated shared values cannot be passed straight to it and need `useSyncSharedValue` — [Filament Reanimated guide](https://margelo.github.io/react-native-filament/docs/guides/reanimated); [useSyncSharedValue source](https://app.unpkg.com/react-native-filament@1.11.0/files/src/hooks/useSyncSharedValue.ts)

### Inferences
- Filament would add a second worklets runtime alongside `react-native-worklets`; avoid unless real 3D models are needed.
- Neither option is in scope for "subtle" depth on a calm, finite app; Reanimated transforms on existing views achieve parallax with zero new dependencies.

### Gaps
- APK size for expo-gl + three or Filament on Android (no source).
- Explicit New Architecture/Fabric status for expo-gl and R3F native on RN 0.86.

## Android pitfalls and reduce-motion across libraries

### Takeaway
Only Reanimated honours reduce motion automatically. Every other library (Lottie, Rive, Skia, 3D) needs an app-level check via `AccessibilityInfo` plus a static fallback. On Android, size cost matters more than usual because the APK is sideloaded rather than split per device.

### Cited Findings
- Reanimated `ReduceMotion.System` is the default for all animations — [Reanimated accessibility guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/)
- RN `reduceMotionChanged` is true when reduce motion is on or the developer option "Transition Animation Scale" is "Animation off" — [RN AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)
- Rive docs: no reduce-motion mention; `frameRate` prop can cap rendering — [Rive RN docs](https://rive.app/docs/runtimes/react-native/react-native.md)
- Skia sideloaded APK +41.3 MB; Rive ~12.3 MB native libs across 4 ABIs — [Skia bundle size](https://shopify.github.io/react-native-skia/docs/getting-started/bundle-size); [Wikimedia T433250](https://phabricator.wikimedia.org/T433250)
- Hermes V1 memory regression with reanimated/worklets fixed in expo@57.0.9 — [Expo SDK 57 changelog](https://expo.dev/changelog/sdk-57)

### Inferences
- Recommended stack from the evidence: Reanimated 4.5.1 (scroll, parallax, breathing, layout, completion) plus react-native-svg for the ring and illustrations; add Lottie 7.3.8 only if a designed illustration file is needed; Rive only if a character must react to inputs; skip Skia and 3D.
- Looping animations (breathing, idle characters) are the main battery cost; stop them when off screen or when the app is backgrounded, and cap Rive with `frameRate`.
- Restricting `abiFilters`/the build to arm64-v8a would cut native-library cost on a Pixel 7 sideload; not verified here.

### Gaps
- No neutral Android jank/battery benchmarks found for Lottie vs Rive vs Skia on RN 0.86.
- Whether the Pixel 7's "Remove animations" accessibility toggle (as opposed to the developer option) sets `isReduceMotionEnabled()` true; check on the phone.
