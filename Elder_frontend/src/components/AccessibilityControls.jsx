import React from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAccessibility } from '../context/AccessibilityContext';
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
  kineticShadows,
} from '../theme/kineticTokens';

const TEXT_OPTIONS = [
  { label: 'Normal', value: 1, sampleSize: 15 },
  { label: 'Large', value: 1.15, sampleSize: 18 },
  { label: 'Extra Large', value: 1.3, sampleSize: 21 },
];

export function AccessibilityButton({ compact = false, style }) {
  const { colors, openAccessibilityModal, highContrast, textScale } = useAccessibility();
  const isModified = highContrast || textScale > 1;

  return (
    <Pressable
      onPress={openAccessibilityModal}
      accessibilityRole="button"
      accessibilityLabel="Open display and accessibility settings"
      style={({ pressed }) => [
        styles.triggerBtn,
        {
          backgroundColor: isModified ? colors.accentContainer : colors.surface,
          borderColor: isModified ? colors.accent : colors.border,
          opacity: pressed ? 0.85 : 1,
        },
        compact && styles.triggerCompact,
        style,
      ]}
    >
      <Ionicons
        name="accessibility-outline"
        size={18}
        color={isModified ? colors.accentForegroundContainer : colors.foreground}
      />
      {!compact && (
        <Text
          style={[
            styles.triggerText,
            { color: isModified ? colors.accentForegroundContainer : colors.foreground },
          ]}
        >
          Aa
        </Text>
      )}
    </Pressable>
  );
}

export function AccessibilityModal() {
  const {
    isModalOpen,
    closeAccessibilityModal,
    textScale,
    setTextScale,
    highContrast,
    toggleHighContrast,
    colors,
    scaleFont,
  } = useAccessibility();

  return (
    <Modal
      visible={isModalOpen}
      transparent
      animationType="fade"
      onRequestClose={closeAccessibilityModal}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={closeAccessibilityModal}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.modalCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderVariant,
            },
            kineticShadows.lg,
          ]}
        >
          <View style={styles.headerRow}>
            <View style={[styles.headerIcon, { backgroundColor: colors.accentContainer }]}>
              <Ionicons name="accessibility" size={22} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.foreground, fontSize: scaleFont(20) }]}>
                Display & Accessibility
              </Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                Adjust text size and contrast for comfortable reading.
              </Text>
            </View>
            <Pressable
              onPress={closeAccessibilityModal}
              accessibilityRole="button"
              accessibilityLabel="Close accessibility settings"
              style={styles.closeIconBtn}
            >
              <Ionicons name="close" size={24} color={colors.mutedForeground} />
            </Pressable>
          </View>

          {/* Text Size Picker */}
          <Text style={[styles.sectionLabel, { color: colors.foreground, fontSize: scaleFont(15) }]}>
            Text size
          </Text>
          <View style={styles.optionRow}>
            {TEXT_OPTIONS.map((opt) => {
              const active = Math.abs(textScale - opt.value) < 0.01;
              return (
                <Pressable
                  key={opt.label}
                  onPress={() => setTextScale(opt.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.optionBtn,
                    {
                      backgroundColor: active ? colors.accentContainer : colors.backgroundContainerLow,
                      borderColor: active ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionSample,
                      {
                        fontSize: opt.sampleSize,
                        color: active ? colors.accentForegroundContainer : colors.foreground,
                      },
                    ]}
                  >
                    Aa
                  </Text>
                  <Text
                    style={[
                      styles.optionLabel,
                      { color: active ? colors.accentForegroundContainer : colors.mutedForeground },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* High Contrast Toggle */}
          <View
            style={[
              styles.switchRow,
              {
                backgroundColor: colors.backgroundContainerLow,
                borderColor: colors.borderVariant,
              },
            ]}
          >
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={[styles.switchTitle, { color: colors.foreground, fontSize: scaleFont(16) }]}>
                High contrast mode
              </Text>
              <Text style={[styles.switchDesc, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                Darker text and stronger borders for extra clarity.
              </Text>
            </View>
            <Switch
              value={highContrast}
              onValueChange={toggleHighContrast}
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Toggle high contrast mode"
            />
          </View>

          {/* Live Preview */}
          <View
            style={[
              styles.previewBox,
              {
                backgroundColor: colors.background,
                borderColor: colors.borderVariant,
              },
            ]}
          >
            <Text style={[styles.previewLabel, { color: colors.accent }]}>Preview</Text>
            <Text style={[styles.previewText, { color: colors.foreground, fontSize: scaleFont(16) }]}>
              ElderConnect makes it easy to request medicine, connect with trusted volunteers, and stay active in your community.
            </Text>
          </View>

          <View style={styles.footerRow}>
            <Pressable
              onPress={() => {
                setTextScale(1);
                if (highContrast) toggleHighContrast();
              }}
              style={styles.resetBtn}
              accessibilityRole="button"
            >
              <Text style={[styles.resetText, { color: colors.mutedForeground }]}>
                Reset defaults
              </Text>
            </Pressable>
            <Pressable
              onPress={closeAccessibilityModal}
              style={[styles.doneBtn, { backgroundColor: colors.accent }]}
              accessibilityRole="button"
            >
              <Text style={[styles.doneText, { color: colors.accentForeground }]}>Done</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  triggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: kineticRadii.full,
    borderWidth: 1,
  },
  triggerCompact: {
    width: 44,
    paddingHorizontal: 0,
  },
  triggerText: {
    fontFamily: appFontFamily,
    fontSize: 15,
    fontWeight: '700',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    borderRadius: kineticRadii.xl,
    borderWidth: 1,
    padding: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 20,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: kineticRadii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: displayFontFamily,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: appFontFamily,
    lineHeight: 20,
  },
  closeIconBtn: {
    padding: 4,
  },
  sectionLabel: {
    fontFamily: appFontFamily,
    fontWeight: '700',
    marginBottom: 10,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  optionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: kineticRadii.md,
    borderWidth: 1.5,
  },
  optionSample: {
    fontFamily: displayFontFamily,
    fontWeight: '700',
    marginBottom: 4,
  },
  optionLabel: {
    fontFamily: appFontFamily,
    fontSize: 13,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    marginBottom: 16,
  },
  switchTitle: {
    fontFamily: appFontFamily,
    fontWeight: '700',
    marginBottom: 2,
  },
  switchDesc: {
    fontFamily: appFontFamily,
    lineHeight: 19,
  },
  previewBox: {
    padding: 14,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    marginBottom: 20,
  },
  previewLabel: {
    fontFamily: appFontFamily,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  previewText: {
    fontFamily: appFontFamily,
    lineHeight: 24,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  resetBtn: {
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  resetText: {
    fontFamily: appFontFamily,
    fontSize: 15,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  doneBtn: {
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: kineticRadii.md,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  doneText: {
    fontFamily: appFontFamily,
    fontSize: 16,
    fontWeight: '700',
  },
});
