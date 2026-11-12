// Source of truth for colour, type, spacing, radius and motion. Never hard-code these values in screens.
// Palette name: Sunset (12 Nov 2026, replacing Daylight's violet, which Najam rejected). Warm and energetic: orange
// actions on calm grounds, and Today's top card softly tinted by the time of day (gold morning, teal afternoon, sunset
// evening, navy night once the set is done). Every text pairing was measured that day: 4.6:1 or better on its own ground, in both schemes.
// error is for things that went wrong, never for streaks or progress.

export const colors = {
  light: {
    bg: '#F6F4F1',
    surface: '#FFFFFF',
    surfaceVariant: '#EEEAE5',
    text: '#1F1A17',
    text2: '#5E5650',
    accent: '#C2410C', // orange: actions, selection, links
    onAccent: '#FFFFFF',
    outline: '#8F857C',
    border: '#E6E0D9',
    track: '#E6E0D9',
    accentContainer: '#FFE6D9',
    go: '#167A4A', // done ticks
    error: '#B23A1E',
  },
  dark: {
    bg: '#141210',
    surface: '#1F1B18',
    surfaceVariant: '#2A2521',
    text: '#F7F2EC',
    text2: '#B9AFA6',
    accent: '#FF8A4C',
    onAccent: '#2A0E02',
    outline: '#7A7068',
    border: '#2F2A26',
    track: '#3A332E',
    accentContainer: '#3A2318',
    go: '#5ED69A',
    error: '#FF9C80',
  },
} as const;

// Today's top card, tinted by the time of day: soft, easy-on-the-eye tones, one set per scheme. Bold colour is kept
// for what you act on (orange buttons), per Dribbble's colour guide that Najam pointed to (12 Nov 2026).
// ink is text on the card, ink2 its quieter text, ring the progress stroke. Night is the finished day.
const night = { bg: '#1B2747', ink: '#F3F1EA', ink2: '#B8C1D9', ring: '#FFC93C', track: 'rgba(243,241,234,0.16)' };
export const fields = {
  light: {
    morning: { bg: '#FFF1CC', ink: '#3A2A00', ink2: '#6B5210', ring: '#B07D00', track: 'rgba(58,42,0,0.12)' },
    day: { bg: '#DCF2EC', ink: '#063A33', ink2: '#2F5F57', ring: '#1E8C79', track: 'rgba(6,58,51,0.12)' },
    evening: { bg: '#FFE4D6', ink: '#4A1A05', ink2: '#7A3C20', ring: '#C2410C', track: 'rgba(74,26,5,0.12)' },
    night,
  },
  dark: {
    morning: { bg: '#2A2312', ink: '#FBEFCB', ink2: '#CDBB8C', ring: '#FFC93C', track: 'rgba(251,239,203,0.14)' },
    day: { bg: '#11302A', ink: '#DDF5EE', ink2: '#9CC9BE', ring: '#34C3A9', track: 'rgba(221,245,238,0.14)' },
    evening: { bg: '#33211A', ink: '#FFE6D9', ink2: '#D9AE98', ring: '#FF8A4C', track: 'rgba(255,230,217,0.14)' },
    night,
  },
} as const;
// The logo's colours: the sun split by the horizon. sunInk is text on the sun (10.5:1).
export const brand = { sun: '#FFC93C', sunset: '#FF7A45', sunInk: '#2E1E00', sunLight: '#FFF0B3', cheek: '#FF9A6B' } as const;

export type FieldName = keyof typeof fields.light;

export const fonts = {
  display: 'Bricolage-ExtraBold', // headings, the day's quote, big numbers
  card: 'Bricolage-SemiBold', // several lines of display text in a list: saved quotes, headlines
  serif: 'Newsreader', // the reading serif, only where the reader chose it
  sans: 'Figtree', // interface and the reading sans
  sansStrong: 'Figtree-Bold', // buttons, labels, row titles
} as const;

// sizes in sp, lineHeight in sp
export const type = {
  quoteHero: { size: 28, line: 34, family: 'display' },
  quoteLong: { size: 22, line: 28, family: 'display' }, // a long quote on the sky card
  stat: { size: 20, line: 26, family: 'display' }, // "2 of 6 done"
  readerBody: { size: 18, line: 29, family: 'serif', min: 15, max: 26 },
  ui: { size: 16, line: 24, family: 'sans' },
  label: { size: 14, line: 20, family: 'sans' },
  caption: { size: 12, line: 16, family: 'sans' },
} as const;

export const radius = {
  quoteCard: 28,
  button: 28, // pills: half the main button height
  row: 20,
  pill: 24,
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const touch = {
  min: 48, // dp, every tappable thing
  mainButton: 56,
} as const;

export const motion = {
  microMs: 100, // feedback (NN/g: about 100 ms)
  componentMs: 250, // a screen or element coming in
  exitMs: 200, // and going out, a little faster
  dayEndMs: 1000, // the one slow moment: the day turning to night on Done
  breathe: { inMs: 4000, outMs: 6000 },
} as const;

export type Scheme = keyof typeof colors;
