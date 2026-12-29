import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAccessibility } from '../context/AccessibilityContext';
import useResponsive from '../hooks/useResponsive';
import { appFontFamily, displayFontFamily, kineticRadii } from '../theme/kineticTokens';

const DEFAULT_STATS = [
  { icon: 'people', value: '10,000+', label: 'Elders supported' },
  { icon: 'heart', value: '5,000+', label: 'Active volunteers' },
  { icon: 'business', value: '50+', label: 'Partner NGOs' },
];

/**
 * Calm, readable community impact strip (replaces the clipped neon marquee ticker).
 */
export default function Marquee({ stats = DEFAULT_STATS, style }) {
  const { colors, scaleFont } = useAccessibility();
  const { isMobile } = useResponsive();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.accentContainer,
          borderColor: colors.borderVariant,
        },
        style,
      ]}
    >
      <View style={[styles.inner, isMobile && styles.innerMobile]}>
        {stats.map((item) => (
          <View key={item.label} style={styles.statItem}>
            <View style={[styles.iconWrap, { backgroundColor: colors.surface }]}>
              <Ionicons name={item.icon} size={20} color={colors.accent} />
            </View>
            <View>
              <Text
                style={[
                  styles.value,
                  { color: colors.accentForegroundContainer, fontSize: scaleFont(22) },
                ]}
              >
                {item.value}
              </Text>
              <Text
                style={[
                  styles.label,
                  { color: colors.foreground, fontSize: scaleFont(14) },
                ]}
              >
                {item.label}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  inner: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 20,
    maxWidth: 1080,
    width: '100%',
    alignSelf: 'center',
  },
  innerMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    paddingHorizontal: 8,
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: kineticRadii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontFamily: displayFontFamily,
    fontWeight: '800',
    lineHeight: 26,
  },
  label: {
    fontFamily: appFontFamily,
    fontWeight: '500',
  },
});
