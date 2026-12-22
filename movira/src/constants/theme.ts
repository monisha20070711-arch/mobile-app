/**
 * Movira Design System & Theme Tokens (Light & Dark Themes)
 * Original terracotta, woven indigo, marigold gold, and parchment palette.
 */

export const APP_INFO = {
  name: 'MOVIRA',
  tagline: 'Discover. Learn. Celebrate Folk Dance.',
  version: '1.0.1',
} as const;

export const LIGHT_COLORS = {
  primary: '#C84B31',
  primaryDark: '#9E3520',
  primaryLight: '#FBEAE5',
  secondary: '#1E3A5F',
  secondaryLight: '#E8EEF5',
  accent: '#E8A838',
  accentLight: '#FDF4E3',

  background: '#FAF6F0',
  surface: '#FFFFFF',
  surfaceAlt: '#F2EAE0',
  textPrimary: '#1F1A17',
  textSecondary: '#6B5E54',
  textMuted: '#9A8D82',
  border: '#E6DDD1',

  success: '#2E7D5B',
  successLight: '#E6F4ED',
  warning: '#D97706',
  error: '#C62828',
  errorLight: '#FDECEC',
  white: '#FFFFFF',
  overlay: 'rgba(31, 26, 23, 0.72)',
};

export const DARK_COLORS: ThemeColors = {
  primary: '#E26A4F',
  primaryDark: '#C84B31',
  primaryLight: '#3C231D',
  secondary: '#6B9AD4',
  secondaryLight: '#1E2D42',
  accent: '#F0B84D',
  accentLight: '#3A2E19',

  background: '#14110F',
  surface: '#1E1916',
  surfaceAlt: '#2A231F',
  textPrimary: '#F7F2EB',
  textSecondary: '#C4B7AA',
  textMuted: '#8D8074',
  border: '#382F29',

  success: '#4ADE80',
  successLight: '#183629',
  warning: '#FBBF24',
  error: '#F87171',
  errorLight: '#3B1B1B',
  white: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.82)',
};

export type ThemeColors = typeof LIGHT_COLORS;

// Backwards-compatible default alias
export const COLORS = LIGHT_COLORS;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const RADII = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
} as const;

export const TYPOGRAPHY = {
  hero: {
    fontSize: 30,
    fontWeight: '800' as const,
    lineHeight: 36,
    letterSpacing: 0.5,
  },
  h1: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 30,
  },
  h2: {
    fontSize: 20,
    fontWeight: '700' as const,
    lineHeight: 26,
  },
  h3: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 22,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500' as const,
    lineHeight: 18,
  },
  label: {
    fontSize: 11,
    fontWeight: '700' as const,
    lineHeight: 15,
    letterSpacing: 0.8,
  },
} as const;

export const SHADOWS = {
  card: {
    shadowColor: '#1F1A17',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
} as const;
