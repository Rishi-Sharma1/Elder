import React, { useRef, useState } from 'react';
import {
  StyleSheet,
  Animated,
  Pressable,
  Text,
  View,
  Platform,
} from 'react-native';
import { useAccessibility } from '../context/AccessibilityContext';
import {
  appFontFamily,
  kineticRadii,
  kineticSpacing,
  kineticShadows,
} from '../theme/kineticTokens';

export default function KineticButton({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'filled' | 'outline' | 'outlined' | 'tonal' | 'ghost' | 'text' | 'inverse'
  style,
  textStyle,
  disabled = false,
  icon,
  iconRight,
  size = 'medium', // 'small' | 'medium' | 'large'
  accessibilityLabel,
}) {
  const { colors, scaleFont } = useAccessibility();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [isHovered, setIsHovered] = useState(false);
  const isWeb = Platform.OS === 'web';

  const handlePressIn = () => {
    if (disabled) return;
    Animated.timing(scaleAnim, {
      toValue: 0.97,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (disabled) return;
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  let bgColor = colors.accent;
  let textColor = colors.accentForeground;
  let borderColor = colors.transparent;
  let borderWidth = 0;
  let textDecorationLine = 'none';
  let shadow = kineticShadows.none;

  if (variant === 'primary' || variant === 'filled') {
    bgColor = isHovered && isWeb ? colors.accentHover : colors.accent;
    textColor = colors.accentForeground;
    shadow = kineticShadows.sm;
  } else if (variant === 'inverse') {
    bgColor = isHovered && isWeb ? colors.backgroundContainerLow : '#FFFFFF';
    textColor = colors.accent;
    shadow = kineticShadows.sm;
  } else if (variant === 'inverseOutlined') {
    bgColor = isHovered && isWeb ? 'rgba(255,255,255,0.14)' : colors.transparent;
    textColor = '#FFFFFF';
    borderColor = 'rgba(255,255,255,0.85)';
    borderWidth = 1.5;
  } else if (variant === 'outline' || variant === 'outlined') {
    bgColor = isHovered && isWeb ? colors.accentContainer : colors.surface;
    textColor = colors.accent;
    borderColor = colors.accent;
    borderWidth = 1.5;
  } else if (variant === 'tonal') {
    bgColor = isHovered && isWeb ? colors.backgroundContainerHigh : colors.accentContainer;
    textColor = colors.accentForegroundContainer;
    borderColor = colors.transparent;
  } else if (variant === 'ghost' || variant === 'text') {
    bgColor = isHovered && isWeb ? colors.accentContainer : colors.transparent;
    textColor = colors.accent;
    textDecorationLine = variant === 'text' ? 'underline' : 'none';
  }

  let height = 50;
  let paddingHorizontal = kineticSpacing.lg;
  let fontSize = scaleFont(16);

  if (size === 'small') {
    height = 42;
    paddingHorizontal = kineticSpacing.md;
    fontSize = scaleFont(15);
  } else if (size === 'large') {
    height = 56;
    paddingHorizontal = kineticSpacing.xl;
    fontSize = scaleFont(17);
  }

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onHoverIn={isWeb ? () => setIsHovered(true) : undefined}
      onHoverOut={isWeb ? () => setIsHovered(false) : undefined}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        isWeb && !disabled ? { cursor: 'pointer' } : null,
        pressed && !disabled ? { opacity: 0.92 } : null,
      ]}
    >
      <Animated.View
        style={[
          styles.buttonContainer,
          shadow,
          {
            backgroundColor: bgColor,
            borderColor,
            borderWidth,
            opacity: disabled ? 0.55 : 1,
            minHeight: height,
            paddingHorizontal,
            transform: [{ scale: scaleAnim }],
          },
          style,
        ]}
      >
        {icon && <View style={styles.iconLeft}>{icon}</View>}
        <Text
          style={[
            styles.text,
            {
              color: textColor,
              fontSize,
              textDecorationLine,
            },
            textStyle,
          ]}
        >
          {title}
        </Text>
        {iconRight && <View style={styles.iconRight}>{iconRight}</View>}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: kineticRadii.md,
    paddingVertical: 10,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  text: {
    fontFamily: appFontFamily,
    fontWeight: '700',
    letterSpacing: 0.1,
    textAlign: 'center',
  },
});
