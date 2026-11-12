// Source of truth for colour, type, spacing, radius and motion. Never hard-code these values in screens.
// Palette name: Sunset (12 Nov 2026, replacing Daylight's violet, which Najam rejected). Warm and energetic: orange
// actions, and Today drenched in the colour of the time of day (gold morning, teal afternoon, sunset evening, navy night
// once the set is done). Every text pairing was measured that day: 4.6:1 or better on its own ground, in both schemes.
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

// Today's whole screen, by time of day; the same in both schemes. ink is text on the field, ink2 its quieter text,
// ring the progress stroke. Night is the finished day, with the sun as the ring.
export const fields = {
  morning: { bg: '#FFC93C', ink: '#2E1E00', ink2: '#5C3D00', ring: '#2E1E00', track: 'rgba(46,30,0,0.16)', bar: 'dark' },
  day: { bg: '#34C3A9', ink: '#032B27', ink2: '#0B4A43', ring: '#032B27', track: 'rgba(3,43,39,0.16)', bar: 'dark' },
  evening: { bg: '#FF7A45', ink: '#2B0C00', ink2: '#5A1F05', ring: '#2B0C00', track: 'rgba(43,12,0,0.16)', bar: 'dark' },
  night: { bg: '#132140', ink: '#FBF6EE', ink2: '#B8C1D9', ring: '#FFC93C', track: 'rgba(251,246,238,0.16)', bar: 'light' },
} as const;
export type FieldName = keyof typeof fields;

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
  microMs: 120, // 100 to 150
  componentMs: 300, // 250 to 350
  breathe: { inMs: 4000, outMs: 6000 },
} as const;

export type Scheme = keyof typeof colors;
