import React, { useContext } from "react";
import {
  View,
  Text,
  Modal,
  Pressable,
  ScrollView,
  Image,
  StyleSheet,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
  kineticShadows,
} from "../theme/kineticTokens";

/**
 * Shared mobile navigation drawer opened via the "Menu" hamburger tab
 * in every role's compact 4-tab + Menu mobile bottom bar.
 */
export default function MobileMenuDrawer({
  visible,
  onClose,
  navigation,
  activeKey,
  navItems,
  hubLabel,
  accentColorKey = "accent",
  accentTintKey = "accentContainer",
  accentTextKey = "accentForegroundContainer",
  roleLabel,
  activeDelivery,
}) {
  const { user, logout } = useContext(AuthContext);
  const { colors, scaleFont, openAccessibilityModal } = useAccessibility();

  const accent = colors[accentColorKey] || colors.accent;
  const accentTint = colors[accentTintKey] || colors.accentContainer;
  const accentText = colors[accentTextKey] || colors.accentForegroundContainer;
  const isProfileActive = activeKey === "MyProfile";

  const goTo = (key) => {
    onClose();
    if (key === activeKey) return;
    if (typeof navigation?.isReady === "function" && !navigation.isReady()) return;
    navigation?.navigate(key);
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
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.drawer,
            kineticShadows.lg,
            { backgroundColor: colors.surface, borderLeftColor: colors.borderVariant },
          ]}
        >
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.borderVariant }]}>
            <View>
              <Text style={[styles.logo, { color: colors.foreground }]}>
                Elder<Text style={{ color: colors.accent }}>Connect</Text>
              </Text>
              <Text style={[styles.hub, { color: colors.mutedForeground }]}>
                {hubLabel}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close menu"
              style={[styles.closeBtn, { backgroundColor: colors.backgroundContainerLow }]}
            >
              <Ionicons name="close" size={22} color={colors.foreground} />
            </Pressable>
          </View>

          {/* Clickable Profile Card */}
          <Pressable
            onPress={() => goTo("MyProfile")}
            accessibilityRole="button"
            style={[
              styles.profileCard,
              {
                borderBottomColor: colors.borderVariant,
                backgroundColor: isProfileActive ? accentTint : colors.surface,
              },
            ]}
          >
            <View style={[styles.avatar, { backgroundColor: isProfileActive ? colors.surface : accentTint }]}>
              {user?.profilePhoto ? (
                <Image source={{ uri: user.profilePhoto }} style={styles.avatarImage} />
              ) : (
                <Text style={[styles.avatarText, { color: accentText }]}>
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.profileName, { color: colors.foreground, fontSize: scaleFont(15) }]} numberOfLines={1}>
                {user?.name || "Member"}
              </Text>
              <Text style={[styles.profileRole, { color: accent, fontSize: scaleFont(12) }]}>
                {roleLabel} • View Profile
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
          </Pressable>

          {/* Full Navigation List */}
          <ScrollView style={styles.navList} showsVerticalScrollIndicator={false}>
            {navItems.map((item) => {
              const isActive = activeKey === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => goTo(item.key)}
                  accessibilityRole="button"
                  style={[
                    styles.navItem,
                    isActive && { backgroundColor: accentTint },
                    Platform.OS === "web" ? { cursor: "pointer" } : null,
                  ]}
                >
                  <Ionicons
                    name={isActive ? item.activeIcon : item.icon}
                    size={21}
                    color={isActive ? accent : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.navLabel,
                      {
                        color: isActive ? accentText : colors.foreground,
                        fontWeight: isActive ? "700" : "500",
                        fontSize: scaleFont(16),
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}

            {activeDelivery && (
              <Pressable
                onPress={() => {
                  onClose();
                  navigation?.navigate("VolunteerActiveDelivery", {
                    orderId: activeDelivery._id,
                  });
                }}
                accessibilityRole="button"
                style={[
                  styles.activeDeliveryBtn,
                  {
                    backgroundColor: colors.secondaryContainer,
                    borderColor: colors.secondary,
                  },
                ]}
              >
                <Ionicons name="bicycle" size={20} color={colors.secondary} />
                <Text
                  style={[
                    styles.navLabel,
                    { color: colors.secondaryForegroundContainer, fontWeight: "700", fontSize: scaleFont(15) },
                  ]}
                >
                  Active Delivery
                </Text>
              </Pressable>
            )}
          </ScrollView>

          {/* Footer Actions */}
          <View style={[styles.footer, { borderTopColor: colors.borderVariant }]}>
            <Pressable
              onPress={() => goTo("MyProfile")}
              accessibilityRole="button"
              style={[styles.navItem, isProfileActive && { backgroundColor: accentTint }]}
            >
              <Ionicons
                name={isProfileActive ? "person" : "person-outline"}
                size={20}
                color={isProfileActive ? accent : colors.mutedForeground}
              />
              <Text style={[styles.navLabel, { color: isProfileActive ? accentText : colors.foreground, fontSize: scaleFont(15) }]}>
                My Profile
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                onClose();
                openAccessibilityModal();
              }}
              accessibilityRole="button"
              style={styles.navItem}
            >
              <Ionicons name="accessibility-outline" size={20} color={colors.mutedForeground} />
              <Text style={[styles.navLabel, { color: colors.foreground, fontSize: scaleFont(15) }]}>
                Text Size & Contrast
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                onClose();
                logout();
              }}
              accessibilityRole="button"
              style={styles.navItem}
            >
              <Ionicons name="log-out-outline" size={20} color={colors.error} />
              <Text style={[styles.navLabel, { color: colors.error, fontWeight: "700", fontSize: scaleFont(15) }]}>
                Sign Out
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  drawer: {
    width: "82%",
    maxWidth: 310,
    height: "100%",
    borderLeftWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  logo: { fontFamily: displayFontFamily, fontSize: 20, fontWeight: "800" },
  hub: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "600", marginTop: 2 },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: kineticRadii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: { width: "100%", height: "100%" },
  avatarText: { fontFamily: displayFontFamily, fontSize: 17, fontWeight: "700" },
  profileName: { fontFamily: appFontFamily, fontWeight: "700" },
  profileRole: { fontFamily: appFontFamily, fontWeight: "600", marginTop: 1 },
  navList: { flex: 1, padding: 12 },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: kineticRadii.md,
    marginBottom: 4,
    minHeight: 46,
  },
  navLabel: { fontFamily: appFontFamily, fontWeight: "500" },
  activeDeliveryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: kineticRadii.md,
    marginTop: 8,
    borderWidth: 1.5,
  },
  footer: { padding: 12, borderTopWidth: 1 },
});
