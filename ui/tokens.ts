// Source of truth for colour, type, spacing, radius and motion. Never hard-code these values in screens.
// Palette name: Daylight (12 Nov 2026, replacing Paper and Moss). A day that visibly moves and ends: Today's sky card
// takes the colour of the time of day and turns to night when the set is done. Every text pairing below was measured
// that day: body and secondary text 4.7:1 or better on its own ground, in both schemes.
// error is for things that went wrong, never for streaks or progress.

export const colors = {
  light: {
    bg: '#F3F4FB',
    surface: '#FFFFFF',
    surfaceVariant: '#E9EAF5',
    text: '#16142B',
    text2: '#565975',
    accent: '#5B3DF5', // violet: actions, selection, links
    onAccent: '#FFFFFF',
    outline: '#8C8FAA',
    border: '#E2E3F0',
    track: '#E2E3F0',
    accentContainer: '#ECE7FF',
    go: '#14824F', // done ticks
    error: '#B23A1E',
  },
  dark: {
    bg: '#100F1C',
    surface: '#1B1A2C',
    surfaceVariant: '#252438',
    text: '#F3F2FB',
    text2: '#ACABC4',
    accent: '#A794FF',
    onAccent: '#140F33',
    outline: '#6F6E8A',
    border: '#2A293F',
    track: '#2E2D45',
    accentContainer: '#2D2657',
    go: '#5FD99A',
    error: '#FF9C80',
  },
} as const;

// The sky card on Today, by time of day; the same in both schemes. ink is text on the field, ink2 its quieter text,
// ring the progress stroke. Night is the finished day.
export const fields = {
  morning: { bg: '#FF8F62', ink: '#2B1007', ink2: '#5A2412', ring: '#2B1007', track: 'rgba(43,16,7,0.18)' },
  day: { bg: '#4FC4FF', ink: '#04263A', ink2: '#0E4562', ring: '#04263A', track: 'rgba(4,38,58,0.18)' },
  evening: { bg: '#5B3DF5', ink: '#FFFFFF', ink2: '#E4DDFF', ring: '#FFFFFF', track: 'rgba(255,255,255,0.25)' },
  night: { bg: '#1C1A3B', ink: '#F3F2FB', ink2: '#B9B6DA', ring: '#C8F560', track: 'rgba(243,242,251,0.16)' },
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
