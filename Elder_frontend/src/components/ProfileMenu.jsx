import { View, Text, TouchableOpacity, Modal, Pressable, Image, StyleSheet } from "react-native";
import { useState, useContext } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import { useNavigation } from "@react-navigation/native";
import { appFontFamily, kineticRadii, kineticShadows } from "../theme/kineticTokens";

export default function ProfileMenu() {
  const [visible, setVisible] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const { colors, openAccessibilityModal, scaleFont } = useAccessibility();
  const navigation = useNavigation();

  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const handleLogout = async () => {
    setVisible(false);
    await logout();
  };

  return (
    <View style={styles.row}>
      <TouchableOpacity
        onPress={openAccessibilityModal}
        accessibilityRole="button"
        accessibilityLabel="Display and accessibility settings"
        style={[
          styles.a11yBtn,
          { backgroundColor: colors.backgroundContainerLow, borderColor: colors.borderVariant },
        ]}
      >
        <Ionicons name="accessibility-outline" size={18} color={colors.foreground} />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => setVisible(true)}
        accessibilityRole="button"
        accessibilityLabel="Open profile menu"
        style={[styles.avatar, { backgroundColor: colors.accent }]}
      >
        {user?.profilePhoto ? (
          <Image source={{ uri: user.profilePhoto }} style={styles.avatarImage} />
        ) : (
          <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
        )}
      </TouchableOpacity>

      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setVisible(false)}
        >
          <View
            style={[
              styles.dropdown,
              kineticShadows.lg,
              { backgroundColor: colors.surface, borderColor: colors.borderVariant },
            ]}
          >
            <View style={[styles.userHeader, { borderBottomColor: colors.borderVariant }]}>
              <Text style={[styles.userName, { color: colors.foreground, fontSize: scaleFont(16) }]} numberOfLines={1}>
                {user?.name || "Member"}
              </Text>
              <Text style={[styles.userRole, { color: colors.accent, fontSize: scaleFont(13) }]}>
                {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "Account"}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => {
                setVisible(false);
                navigation.navigate("MyProfile");
              }}
              style={styles.menuItem}
              accessibilityRole="button"
            >
              <Ionicons name="person-outline" size={18} color={colors.foreground} />
              <Text style={[styles.menuText, { color: colors.foreground, fontSize: scaleFont(15) }]}>
                My Profile
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setVisible(false);
                openAccessibilityModal();
              }}
              style={styles.menuItem}
              accessibilityRole="button"
            >
              <Ionicons name="accessibility-outline" size={18} color={colors.foreground} />
              <Text style={[styles.menuText, { color: colors.foreground, fontSize: scaleFont(15) }]}>
                Text Size & Contrast
              </Text>
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: colors.borderVariant }]} />

            <TouchableOpacity
              onPress={handleLogout}
              style={styles.menuItem}
              accessibilityRole="button"
            >
              <Ionicons name="log-out-outline" size={18} color={colors.error} />
              <Text style={[styles.menuText, { color: colors.error, fontSize: scaleFont(15), fontWeight: "700" }]}>
                Sign Out
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginRight: 10,
  },
  a11yBtn: {
    width: 38,
    height: 38,
    borderRadius: kineticRadii.full,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarText: {
    color: "#FFFFFF",
    fontFamily: appFontFamily,
    fontWeight: "700",
    fontSize: 15,
  },
  backdrop: {
    flex: 1,
  },
  dropdown: {
    position: "absolute",
    top: 62,
    right: 12,
    borderRadius: kineticRadii.lg,
    borderWidth: 1,
    paddingVertical: 8,
    width: 220,
  },
  userHeader: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    marginBottom: 4,
  },
  userName: {
    fontFamily: appFontFamily,
    fontWeight: "700",
  },
  userRole: {
    fontFamily: appFontFamily,
    fontWeight: "600",
    marginTop: 2,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
  },
  menuText: {
    fontFamily: appFontFamily,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
});
