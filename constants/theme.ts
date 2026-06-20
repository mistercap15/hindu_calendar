/**
 * Design system for the Hindu Calendar app.
 *
 * Aesthetic: a modern "celestial / cosmic" theme rooted in Hindu jyotish
 * imagery — deep indigo night skies, saffron sunrise, temple gold accents.
 * Everything is built to feel premium: gradients, glass surfaces, soft glows.
 */

export const palette = {
  // Night / cosmos
  void: '#0B0712',
  night: '#120B22',
  nightAlt: '#1A1030',
  twilight: '#241544',
  dusk: '#2E1A52',

  // Saffron / sun
  saffron: '#FF7A1A',
  saffronDeep: '#E85D04',
  marigold: '#FFB627',
  ember: '#FF4D2E',

  // Temple gold
  gold: '#F5C451',
  goldSoft: '#E8B84B',
  goldDim: '#9A7B3A',

  // Lotus / accent
  lotus: '#FF5C8A',
  lotusDeep: '#C9184A',
  amethyst: '#9D4EDD',
  indigo: '#5A4FCF',

  // Sacred greens / tulsi
  tulsi: '#3FB984',

  // Neutrals on dark
  cream: '#FBF3E4',
  parchment: '#EADBC0',
  mist: '#B9AFD0',
  muted: '#8A80A8',
  faint: '#5E5675',

  white: '#FFFFFF',
  black: '#000000',
} as const;

export const colors = {
  bg: palette.void,
  bgElevated: palette.night,
  surface: 'rgba(255,255,255,0.05)',
  surfaceStrong: 'rgba(255,255,255,0.08)',
  surfaceBorder: 'rgba(255,255,255,0.10)',
  glassBorder: 'rgba(245,196,81,0.18)',

  text: palette.cream,
  textDim: palette.mist,
  textMuted: palette.muted,
  textFaint: palette.faint,

  accent: palette.gold,
  accentWarm: palette.saffron,
  accentPink: palette.lotus,

  tabBar: 'rgba(18,11,34,0.86)',
  tabActive: palette.gold,
  tabInactive: palette.muted,
} as const;

/** Reusable gradient color stops (use with expo-linear-gradient). */
export const gradients = {
  // Main app background — deep cosmic night
  cosmos: ['#0B0712', '#150A2A', '#1E1140', '#0B0712'] as const,
  // Sunrise hero
  sunrise: ['#FF4D2E', '#FF7A1A', '#FFB627'] as const,
  // Dusk hero
  dusk: ['#2E1A52', '#5A4FCF', '#FF5C8A'] as const,
  // Gold sheen for highlighted cards
  gold: ['#F5C451', '#E8B84B', '#9A7B3A'] as const,
  // Lotus accent
  lotus: ['#FF5C8A', '#C9184A', '#9D4EDD'] as const,
  // Auspicious / good muhurat
  auspicious: ['#3FB984', '#2A9D8F'] as const,
  // Inauspicious / avoid
  inauspicious: ['#C9184A', '#7A0E2E'] as const,
  // Card glass tint
  glass: ['rgba(157,78,221,0.16)', 'rgba(255,122,26,0.06)'] as const,
  // Moon glow
  moon: ['#FBF3E4', '#E8B84B'] as const,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const font = {
  // System fonts; weights tuned for a refined feel.
  display: 'System',
  body: 'System',
} as const;

export const type = {
  hero: { fontSize: 44, fontWeight: '800' as const, letterSpacing: -1 },
  h1: { fontSize: 30, fontWeight: '800' as const, letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '700' as const },
  title: { fontSize: 16, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '500' as const },
  label: { fontSize: 13, fontWeight: '600' as const, letterSpacing: 0.2 },
  caption: { fontSize: 12, fontWeight: '500' as const, letterSpacing: 0.3 },
  micro: { fontSize: 10.5, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;

export const shadow = {
  glow: {
    shadowColor: palette.gold,
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  soft: {
    shadowColor: palette.black,
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
} as const;
