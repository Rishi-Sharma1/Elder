import React, { useState } from 'react';
import { View, StyleSheet, Platform, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useAccessibility } from '../../context/AccessibilityContext';
import { kineticRadii, kineticShadows } from '../../theme/kineticTokens';

/**
 * Clean elevated card with subtle border highlight on hover — no text-washing neon glare.
 */
export function SpotlightCard({ children, style, spotlightColor, onPress, accessibilityLabel }) {
  const { colors, highContrast } = useAccessibility();
  const isWeb = Platform.OS === 'web';
  const [isHovered, setIsHovered] = useState(false);
  const scale = useSharedValue(1);

  const accentColor = spotlightColor || colors.accent;

  const handleHoverIn = () => {
    setIsHovered(true);
    scale.value = withTiming(1.01, { duration: 180 });
  };

  const handleHoverOut = () => {
    setIsHovered(false);
    scale.value = withTiming(1, { duration: 180 });
  };

  const handlePressIn = () => {
    scale.value = withTiming(0.985, { duration: 140 });
  };

  const handlePressOut = () => {
    scale.value = withTiming(isHovered ? 1.01 : 1, { duration: 140 });
  };

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.container,
        isHovered ? kineticShadows.md : kineticShadows.sm,
        {
          backgroundColor: colors.surface,
          borderColor: isHovered ? accentColor : colors.borderVariant,
          borderWidth: highContrast ? 2 : 1.5,
        },
        style,
        cardAnimatedStyle,
      ]}
    >
      <Pressable
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={accessibilityLabel}
        style={[
          styles.pressableContainer,
          isWeb && onPress ? { cursor: 'pointer' } : null,
        ]}
      >
        <View style={styles.innerCard}>{children}</View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: kineticRadii.lg,
    overflow: 'hidden',
  },
  pressableContainer: {
    flex: 1,
  },
  innerCard: {
    flex: 1,
  },
});
