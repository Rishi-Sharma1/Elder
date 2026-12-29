import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Platform } from 'react-native';
import { kineticColors, highContrastColors } from '../theme/kineticTokens';

const STORAGE_KEY = 'elder_connect_a11y_prefs';

export const AccessibilityContext = createContext({
  textScale: 1,
  setTextScale: () => {},
  highContrast: false,
  setHighContrast: () => {},
  toggleHighContrast: () => {},
  colors: kineticColors,
  scaleFont: (size) => size,
  isModalOpen: false,
  openAccessibilityModal: () => {},
  closeAccessibilityModal: () => {},
});

export function AccessibilityProvider({ children }) {
  const [textScale, setTextScale] = useState(1);
  const [highContrast, setHighContrast] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load saved preferences on web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.textScale === 'number') setTextScale(parsed.textScale);
          if (typeof parsed.highContrast === 'boolean') setHighContrast(parsed.highContrast);
        }
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  // Persist preferences on web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ textScale, highContrast })
        );
      } catch {
        // Ignore storage errors
      }
    }
  }, [textScale, highContrast]);

  // Apply root font size scaling on web slightly for accessibility
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dataset.highContrast = highContrast ? 'true' : 'false';
    }
  }, [highContrast]);

  const colors = useMemo(
    () => (highContrast ? highContrastColors : kineticColors),
    [highContrast]
  );

  const scaleFont = useMemo(
    () => (baseSize) => Math.round(baseSize * textScale),
    [textScale]
  );

  const value = useMemo(
    () => ({
      textScale,
      setTextScale,
      highContrast,
      setHighContrast,
      toggleHighContrast: () => setHighContrast((prev) => !prev),
      colors,
      scaleFont,
      isModalOpen,
      openAccessibilityModal: () => setIsModalOpen(true),
      closeAccessibilityModal: () => setIsModalOpen(false),
    }),
    [textScale, highContrast, colors, scaleFont, isModalOpen]
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  return useContext(AccessibilityContext);
}
