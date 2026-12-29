import { Dimensions, Platform } from 'react-native';

const { width } = Dimensions.get('window');

const clamp = (min, preferred, max) => Math.max(min, Math.min(preferred, max));

// Clean, high-legibility font stack across Web, iOS, and Android.
// Loaded via Google Fonts on Web inside App.jsx; gracefully falls back to system sans-serif.
export const appFontFamily = Platform.select({
  web: '"Atkinson Hyperlegible", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  ios: undefined,
  android: 'sans-serif',
  default: undefined,
});

export const displayFontFamily = Platform.select({
  web: '"Plus Jakarta Sans", "Atkinson Hyperlegible", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  ios: undefined,
  android: 'sans-serif-medium',
  default: undefined,
});

// Warm, calm, senior-friendly default light palette (WCAG AA/AAA contrast)
export const kineticColors = {
  // Surfaces & Backgrounds
  background: '#FAF8F5',
  backgroundContainerLow: '#F3EFE9',
  backgroundContainer: '#FFFFFF',
  backgroundContainerHigh: '#EFEAE1',
  backgroundVariant: '#EFEAE1',
  surface: '#FFFFFF',
  surfaceMuted: '#F3EFE9',

  // Text
  foreground: '#18222F',
  mutedForeground: '#475569',
  placeholder: '#64748B',
  muted: '#E2E8F0',

  // Primary Brand: Calm Deep Teal (healthcare, trust, clarity)
  accent: '#0F766E',
  accentHover: '#115E59',
  accentDark: '#115E59',
  accentForeground: '#FFFFFF',
  accentContainer: '#CCFBF1',
  accentForegroundContainer: '#115E59',

  // Secondary Brand: Warm Amber (human warmth, volunteers, highlights)
  secondary: '#B45309',
  secondaryForeground: '#FFFFFF',
  secondaryContainer: '#FEF3C7',
  secondaryForegroundContainer: '#78350F',

  // Info / NGO Accent: Trustworthy Royal Blue
  info: '#1D4ED8',
  infoForeground: '#FFFFFF',
  infoContainer: '#DBEAFE',
  infoForegroundContainer: '#1E3A8A',

  // Semantic Status
  success: '#15803D',
  successContainer: '#DCFCE7',
  warning: '#B45309',
  warningContainer: '#FEF3C7',
  error: '#B91C1C',
  errorForeground: '#FFFFFF',
  errorContainer: '#FEE2E2',

  // Borders & Dividers
  border: '#CBD5E1',
  borderVariant: '#E2E8F0',
  outline: '#94A3B8',
  transparent: 'transparent',
  overlay: 'rgba(24, 34, 47, 0.5)',
};

// High-Contrast palette toggled via Accessibility Controls
export const highContrastColors = {
  ...kineticColors,
  background: '#FFFFFF',
  backgroundContainerLow: '#F8FAFC',
  backgroundContainer: '#FFFFFF',
  backgroundContainerHigh: '#F1F5F9',
  backgroundVariant: '#F1F5F9',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  foreground: '#000000',
  mutedForeground: '#1E293B',
  placeholder: '#334155',
  accent: '#065F46',
  accentHover: '#064E3B',
  accentDark: '#064E3B',
  accentForeground: '#FFFFFF',
  accentContainer: '#D1FAE5',
  accentForegroundContainer: '#064E3B',
  secondary: '#92400E',
  secondaryContainer: '#FDE68A',
  secondaryForegroundContainer: '#451A03',
  info: '#1E40AF',
  infoContainer: '#BFDBFE',
  infoForegroundContainer: '#172554',
  error: '#991B1B',
  errorContainer: '#FECACA',
  border: '#0F172A',
  borderVariant: '#334155',
  outline: '#0F172A',
};

export const kineticTypography = {
  hero: {
    fontFamily: displayFontFamily,
    fontSize: clamp(32, width * 0.04, 52),
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: clamp(32, width * 0.04, 52) * 1.15,
  },
  heading: {
    fontFamily: displayFontFamily,
    fontSize: clamp(26, width * 0.03, 38),
    fontWeight: '700',
    letterSpacing: -0.5,
    lineHeight: clamp(26, width * 0.03, 38) * 1.2,
  },
  subheading: {
    fontFamily: displayFontFamily,
    fontSize: clamp(20, width * 0.022, 28),
    fontWeight: '700',
    letterSpacing: -0.3,
    lineHeight: clamp(20, width * 0.022, 28) * 1.25,
  },
  cardTitle: {
    fontFamily: displayFontFamily,
    fontSize: clamp(17, width * 0.015, 20),
    fontWeight: '700',
    letterSpacing: -0.1,
    lineHeight: clamp(17, width * 0.015, 20) * 1.3,
  },
  body: {
    fontFamily: appFontFamily,
    fontSize: 16,
    fontWeight: '400',
    color: kineticColors.mutedForeground,
    lineHeight: 25,
  },
  bodyLarge: {
    fontFamily: appFontFamily,
    fontSize: 18,
    fontWeight: '400',
    color: kineticColors.mutedForeground,
    lineHeight: 28,
  },
  label: {
    fontFamily: appFontFamily,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
    lineHeight: 20,
  },
  button: {
    fontFamily: appFontFamily,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  massiveNumber: {
    fontFamily: displayFontFamily,
    fontSize: clamp(32, width * 0.04, 48),
    fontWeight: '800',
    color: kineticColors.foreground,
  },
};

export const kineticSpacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 64,
};

export const kineticRadii = {
  none: 0,
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const kineticBorders = {
  width: 1,
  thick: 2,
  hairline: 1,
  color: kineticColors.borderVariant,
};

export const kineticShadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  lg: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
};
