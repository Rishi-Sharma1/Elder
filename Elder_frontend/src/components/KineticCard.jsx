import React, { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Pressable,
  Platform,
} from 'react-native';
import { useAccessibility } from '../context/AccessibilityContext';
import {
  kineticRadii,
  kineticSpacing,
  kineticShadows,
} from '../theme/kineticTokens';

export default function KineticCard({
  children,
  style,
  onPress,
  hoverable = false,
  disabled = false,
  variant = 'elevated', // 'elevated' | 'filled' | 'outlined'
}) {
  const { colors, highContrast } = useAccessibility();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [isHovered, setIsHovered] = useState(false);

  const isWeb = Platform.OS === 'web';
  const isInteractive = Boolean(onPress) || (hoverable && isWeb);

  let backgroundColor = colors.surface;
  let borderColor = colors.borderVariant;
  let borderWidth = highContrast ? 2 : 1;
  let shadow = variant === 'outlined' ? kineticShadows.none : kineticShadows.sm;

  if (variant === 'filled') {
    backgroundColor = colors.backgroundContainerLow;
    borderColor = colors.borderVariant;
  }

  if (isHovered && isWeb && isInteractive) {
    borderColor = colors.accent;
    shadow = kineticShadows.md;
  }

  const handlePressIn = () => {
    if (!onPress || disabled) return;
    Animated.timing(scaleAnim, {
      toValue: 0.985,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (!onPress || disabled) return;
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const CardContent = (
    <Animated.View
      style={[
        styles.card,
        shadow,
        {
          backgroundColor,
          borderColor,
          borderWidth,
          transform: [{ scale: scaleAnim }],
        },
        style,
      ]}
    >
      {typeof children === 'function'
        ? children({ isHovered: isHovered && isWeb })
        : children}
    </Animated.View>
  );

  if (isInteractive) {
    return (
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onHoverIn={isWeb ? () => setIsHovered(true) : undefined}
        onHoverOut={isWeb ? () => setIsHovered(false) : undefined}
        disabled={disabled}
        accessibilityRole={onPress ? 'button' : undefined}
        style={isWeb && onPress ? { cursor: 'pointer' } : undefined}
      >
        {CardContent}
      </Pressable>
    );
  }

  return CardContent;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: kineticRadii.lg,
    padding: kineticSpacing.lg,
    overflow: 'hidden',
  },
});
