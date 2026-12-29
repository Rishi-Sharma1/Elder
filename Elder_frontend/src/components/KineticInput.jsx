import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Platform,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAccessibility } from '../context/AccessibilityContext';
import {
  appFontFamily,
  kineticRadii,
  kineticSpacing,
} from '../theme/kineticTokens';

export default function KineticInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  error,
  helperText,
  multiline,
  numberOfLines,
  style,
  inputStyle,
  keyboardType = 'default',
  autoCapitalize = 'none',
  leftIcon,
  ...props
}) {
  const { colors, highContrast, scaleFont } = useAccessibility();
  const [isFocused, setIsFocused] = useState(false);
  const [hidePassword, setHidePassword] = useState(Boolean(secureTextEntry));
  const isWeb = Platform.OS === 'web';

  const hasError = Boolean(error);
  const borderColor = hasError
    ? colors.error
    : isFocused
    ? colors.accent
    : colors.border;

  const computedPlaceholder =
    placeholder || (label ? `Enter your ${label.toLowerCase()}` : '');

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text
          style={[
            styles.label,
            {
              color: hasError ? colors.error : colors.foreground,
              fontSize: scaleFont(15),
            },
          ]}
        >
          {label}
        </Text>
      )}

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: colors.surface,
            borderColor,
            borderWidth: isFocused || highContrast ? 2 : 1.5,
          },
          multiline && styles.multilineWrapper,
        ]}
      >
        {leftIcon && (
          <View style={styles.leftIcon}>
            <Ionicons
              name={leftIcon}
              size={20}
              color={isFocused ? colors.accent : colors.mutedForeground}
            />
          </View>
        )}

        <TextInput
          style={[
            styles.input,
            {
              color: colors.foreground,
              fontSize: scaleFont(16),
              paddingLeft: leftIcon ? 8 : 16,
              paddingRight: secureTextEntry ? 8 : 16,
            },
            multiline && styles.multilineInput,
            isWeb && { outlineStyle: 'none' },
            inputStyle,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={computedPlaceholder}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={secureTextEntry ? hidePassword : false}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          multiline={multiline}
          numberOfLines={numberOfLines}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          accessibilityLabel={label || computedPlaceholder}
          {...props}
        />

        {secureTextEntry && (
          <Pressable
            onPress={() => setHidePassword((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={hidePassword ? 'Show password' : 'Hide password'}
            style={styles.eyeButton}
            hitSlop={8}
          >
            <Ionicons
              name={hidePassword ? 'eye-outline' : 'eye-off-outline'}
              size={22}
              color={colors.mutedForeground}
            />
          </Pressable>
        )}
      </View>

      {typeof error === 'string' && error.length > 0 ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={16} color={colors.error} />
          <Text style={[styles.errorText, { color: colors.error, fontSize: scaleFont(14) }]}>
            {error}
          </Text>
        </View>
      ) : helperText ? (
        <Text
          style={[
            styles.helperText,
            { color: colors.mutedForeground, fontSize: scaleFont(13) },
          ]}
        >
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: kineticSpacing.md + 4,
    width: '100%',
  },
  label: {
    fontFamily: appFontFamily,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: kineticRadii.md,
    minHeight: 52,
    overflow: 'hidden',
  },
  multilineWrapper: {
    alignItems: 'flex-start',
    minHeight: 112,
  },
  leftIcon: {
    paddingLeft: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minHeight: 52,
    fontFamily: appFontFamily,
    fontWeight: '400',
    paddingVertical: 12,
  },
  multilineInput: {
    minHeight: 112,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  eyeButton: {
    paddingHorizontal: 14,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  errorText: {
    fontFamily: appFontFamily,
    fontWeight: '500',
    flex: 1,
  },
  helperText: {
    fontFamily: appFontFamily,
    marginTop: 6,
    lineHeight: 18,
  },
});
