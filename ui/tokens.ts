// Source of truth for colour, type, spacing, radius and motion.
// Palette name: Paper and Moss. Never hard-code these values in screens.
// error: a muted clay for things that went wrong (never for streaks or progress). Checked 12 Nov 2026:
// light #9A4A2F is 5.5:1 on bg, 5.8:1 on surface, 5.1:1 on surfaceVariant; dark #D9957D is 7.6, 7.1 and 6.4:1.

export const colors = {
  light: {
    bg: '#F6F1E7',
    surface: '#FBF8F1',
    surfaceVariant: '#EFE8DA',
    text: '#2A2622',
    text2: '#5E564C',
    accent: '#3F6246',
    onAccent: '#FFFFFF',
    outline: '#8A8173',
    // used in the reference mocks, not in the original palette table
    border: '#E4DCCB',
    track: '#DDD3C0',
    accentContainer: '#DCE6DA',
    error: '#9A4A2F',
  },
  dark: {
    bg: '#15130F',
    surface: '#1D1A15',
    surfaceVariant: '#26221C',
    text: '#E8E2D6',
    text2: '#B3AA9B',
    accent: '#9CC3A0',
    onAccent: '#10200F',
    outline: '#7A7266',
    border: '#2E2A23',
    track: '#3A352C',
    accentContainer: '#2B3A2D',
    error: '#D9957D',
  },
} as const;

export const fonts = {
  serif: 'Newsreader', // quotes and reader body
  sans: 'Inter', // everything else
  sansStrong: 'Inter-SemiBold', // buttons, labels that need weight 600
} as const;

// sizes in sp, lineHeight in sp
export const type = {
  quoteHero: { size: 30, line: 38, family: 'serif' },
  readerBody: { size: 18, line: 29, family: 'serif', min: 15, max: 26 },
  ui: { size: 16, line: 24, family: 'sans' },
  label: { size: 14, line: 20, family: 'sans' },
  caption: { size: 12, line: 16, family: 'sans' },
} as const;

export const radius = {
  quoteCard: 28,
  button: 16,
  row: 16,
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
