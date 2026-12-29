import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
  kineticShadows,
} from "../theme/kineticTokens";

export default function RoleSelectModal({ visible, onClose }) {
  const navigation = useNavigation();
  const { colors, scaleFont, highContrast } = useAccessibility();

  const roles = [
    {
      key: "elder",
      title: "Elder / Senior",
      desc: "Request medicine, groceries, daily help, or chat with our 24/7 assistant.",
      icon: "heart",
      accent: colors.accent,
      tint: colors.accentContainer,
      badgeText: colors.accentForegroundContainer,
    },
    {
      key: "volunteer",
      title: "Volunteer",
      desc: "Help seniors near you with errands, companionship, and deliveries.",
      icon: "people",
      accent: colors.secondary,
      tint: colors.secondaryContainer,
      badgeText: colors.secondaryForegroundContainer,
    },
    {
      key: "ngo",
      title: "NGO / Organization",
      desc: "Coordinate volunteers, manage requests, and host community events.",
      icon: "business",
      accent: colors.info,
      tint: colors.infoContainer,
      badgeText: colors.infoForegroundContainer,
    },
  ];

  const selectRole = (role) => {
    onClose();
    navigation.navigate("Signup", { role });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
      >
        <Pressable
          style={[
            styles.modalContainer,
            kineticShadows.lg,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderVariant,
              borderWidth: highContrast ? 2 : 1,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground, fontSize: scaleFont(24) }]}>
              Choose your role
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
              Tell us how you would like to use ElderConnect.
            </Text>
          </View>

          {roles.map((role) => (
            <Pressable
              key={role.key}
              onPress={() => selectRole(role.key)}
              accessibilityRole="button"
              accessibilityLabel={`Sign up as ${role.title}`}
              style={({ pressed, hovered }) => [
                styles.roleCard,
                {
                  backgroundColor: hovered ? role.tint : colors.background,
                  borderColor: hovered ? role.accent : colors.borderVariant,
                  borderLeftColor: role.accent,
                  borderWidth: highContrast ? 2 : 1.5,
                  borderLeftWidth: 5,
                  opacity: pressed ? 0.9 : 1,
                },
                Platform.OS === "web" ? { cursor: "pointer" } : null,
              ]}
            >
              <View style={[styles.iconCircle, { backgroundColor: role.tint }]}>
                <Ionicons name={role.icon} size={24} color={role.accent} />
              </View>
              <View style={styles.cardTextContainer}>
                <Text style={[styles.cardTitle, { color: colors.foreground, fontSize: scaleFont(17) }]}>
                  {role.title}
                </Text>
                <Text style={[styles.cardText, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                  {role.desc}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.mutedForeground} />
            </Pressable>
          ))}

          <Pressable
            style={[
              styles.closeBtn,
              {
                borderColor: colors.border,
                backgroundColor: colors.surface,
              },
              Platform.OS === "web" ? { cursor: "pointer" } : null,
            ]}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Cancel role selection"
          >
            <Text style={[styles.closeBtnText, { color: colors.foreground, fontSize: scaleFont(16) }]}>
              Cancel
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 480,
    borderRadius: kineticRadii.xl,
    padding: 24,
  },
  header: {
    marginBottom: 20,
    alignItems: "center",
  },
  title: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    marginBottom: 6,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: appFontFamily,
    textAlign: "center",
    lineHeight: 22,
  },
  roleCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: kineticRadii.lg,
    marginBottom: 12,
    gap: 14,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: kineticRadii.full,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTextContainer: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    marginBottom: 3,
  },
  cardText: {
    fontFamily: appFontFamily,
    lineHeight: 20,
  },
  closeBtn: {
    marginTop: 6,
    minHeight: 48,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtnText: {
    fontFamily: appFontFamily,
    fontWeight: "700",
  },
});
