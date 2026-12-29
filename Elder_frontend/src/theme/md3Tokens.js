import { appFontFamily, displayFontFamily } from './kineticTokens';

// Aligned warm, calm, senior-friendly Material 3 light palette
export const md3Colors = {
  // Primary: Calm Deep Teal
  primary: '#0F766E',
  onPrimary: '#FFFFFF',
  primaryContainer: '#CCFBF1',
  onPrimaryContainer: '#115E59',

  // Secondary: Trustworthy Slate Blue
  secondary: '#1D4ED8',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#DBEAFE',
  onSecondaryContainer: '#1E3A8A',

  // Tertiary: Warm Amber
  tertiary: '#B45309',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#FEF3C7',
  onTertiaryContainer: '#78350F',

  // Surfaces
  background: '#FAF8F5',
  onBackground: '#18222F',
  surface: '#FFFFFF',
  onSurface: '#18222F',
  surfaceVariant: '#F3EFE9',
  onSurfaceVariant: '#475569',

  // Containers
  surfaceContainerLow: '#F3EFE9',
  surfaceContainer: '#FFFFFF',
  surfaceContainerHigh: '#EFEAE1',
  surfaceContainerHighest: '#FFFFFF',

  // Borders & States
  outline: '#94A3B8',
  outlineVariant: '#E2E8F0',
  error: '#B91C1C',
  onError: '#FFFFFF',
  errorContainer: '#FEE2E2',
  success: '#15803D',
  successContainer: '#DCFCE7',
};

export const md3Typography = {
  displayLarge: { fontFamily: displayFontFamily, fontSize: 48, lineHeight: 56, fontWeight: '800', letterSpacing: -0.5 },
  displayMedium: { fontFamily: displayFontFamily, fontSize: 40, lineHeight: 48, fontWeight: '700', letterSpacing: -0.25 },
  displaySmall: { fontFamily: displayFontFamily, fontSize: 32, lineHeight: 40, fontWeight: '700', letterSpacing: 0 },

  headlineLarge: { fontFamily: displayFontFamily, fontSize: 28, lineHeight: 36, fontWeight: '700', letterSpacing: -0.2 },
  headlineMedium: { fontFamily: displayFontFamily, fontSize: 24, lineHeight: 32, fontWeight: '700', letterSpacing: -0.1 },
  headlineSmall: { fontFamily: displayFontFamily, fontSize: 20, lineHeight: 28, fontWeight: '700', letterSpacing: 0 },

  titleLarge: { fontFamily: displayFontFamily, fontSize: 20, lineHeight: 28, fontWeight: '700', letterSpacing: 0 },
  titleMedium: { fontFamily: appFontFamily, fontSize: 17, lineHeight: 24, fontWeight: '700', letterSpacing: 0.1 },
  titleSmall: { fontFamily: appFontFamily, fontSize: 15, lineHeight: 22, fontWeight: '600', letterSpacing: 0.1 },

  bodyLarge: { fontFamily: appFontFamily, fontSize: 17, lineHeight: 26, fontWeight: '400', letterSpacing: 0.15 },
  bodyMedium: { fontFamily: appFontFamily, fontSize: 15, lineHeight: 23, fontWeight: '400', letterSpacing: 0.15 },
  bodySmall: { fontFamily: appFontFamily, fontSize: 14, lineHeight: 20, fontWeight: '400', letterSpacing: 0.1 },

  labelLarge: { fontFamily: appFontFamily, fontSize: 15, lineHeight: 20, fontWeight: '700', letterSpacing: 0.1 },
  labelMedium: { fontFamily: appFontFamily, fontSize: 14, lineHeight: 18, fontWeight: '600', letterSpacing: 0.15 },
  labelSmall: { fontFamily: appFontFamily, fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.2 },
};

export const md3Radii = {
  none: 0,
  extraSmall: 6,
  small: 8,
  medium: 12,
  large: 16,
  extraLarge: 24,
  full: 9999,
};

export const md3Elevation = {
  level0: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  level1: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  level2: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  level3: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 5,
  },
  level4: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
  level5: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 8,
  },
};
