import { useContext, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, Pressable, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import useResponsive from "../hooks/useResponsive";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import { appFontFamily, displayFontFamily, kineticRadii } from "../theme/kineticTokens";
import MobileMenuDrawer from "./MobileMenuDrawer";

const navItems = [
  { key: "VolunteerDashboard", label: "Dashboard", shortLabel: "Home", icon: "home-outline", activeIcon: "home" },
  { key: "AvailableRequests", label: "Find Work", shortLabel: "Find", icon: "search-outline", activeIcon: "search" },
  { key: "MyTasks", label: "My Tasks", shortLabel: "Tasks", icon: "checkmark-circle-outline", activeIcon: "checkmark-circle" },
  { key: "CommunityScreen", label: "Community", shortLabel: "Groups", icon: "newspaper-outline", activeIcon: "newspaper" },
  { key: "NGOsScreen", label: "Partner NGOs", shortLabel: "NGOs", icon: "business-outline", activeIcon: "business" },
  { key: "MyNGOsScreen", label: "My NGOs", shortLabel: "My NGOs", icon: "people-outline", activeIcon: "people" },
  { key: "EventsScreen", label: "Events", shortLabel: "Events", icon: "calendar-outline", activeIcon: "calendar" },
];

const mobileItems = [
  ...navItems,
  { key: "MyProfile", label: "My Profile", shortLabel: "Profile", icon: "person-outline", activeIcon: "person" },
];

function navigateTo(navigation, key, activeKey) {
  if (key === activeKey) return;
  if (typeof navigation?.isReady === "function" && !navigation.isReady()) return;
  navigation?.navigate(key);
}

export default function VolunteerSidebar({ navigation, activeKey, activeDelivery }) {
  const { showSidebar } = useResponsive();
  const { user, logout } = useContext(AuthContext);
  const { colors, scaleFont, openAccessibilityModal } = useAccessibility();
  const [hoveredKey, setHoveredKey] = useState(null);

  if (!showSidebar) return null;

  const isProfileActive = activeKey === "MyProfile";

  return (
    <View style={[styles.sidebar, { backgroundColor: colors.surface, borderRightColor: colors.borderVariant }]}>
      <View style={[styles.sidebarHeader, { borderBottomColor: colors.borderVariant }]}>
        <View style={styles.brandRow}>
          <View style={[styles.logoBadge, { backgroundColor: colors.secondaryContainer }]}>
            <Ionicons name="people" size={18} color={colors.secondary} />
          </View>
          <Text style={[styles.logo, { color: colors.foreground }]}>
            Elder<Text style={{ color: colors.accent }}>Connect</Text>
          </Text>
        </View>
        <Text style={[styles.hub, { color: colors.mutedForeground }]}>Volunteer Hub</Text>
      </View>

      <Pressable
        onPress={() => navigateTo(navigation, "MyProfile", activeKey)}
        accessibilityRole="button"
        accessibilityLabel="Open My Profile"
        style={[
          styles.profileSection,
          {
            borderBottomColor: colors.borderVariant,
            backgroundColor: isProfileActive ? colors.accentContainer : colors.surface,
          },
          Platform.OS === "web" ? { cursor: "pointer" } : null,
        ]}
      >
        <View style={[styles.avatar, { backgroundColor: isProfileActive ? colors.surface : colors.secondaryContainer }]}>
          {user?.profilePhoto ? (
            <Image source={{ uri: user.profilePhoto }} style={styles.avatarImage} />
          ) : (
            <Text style={[styles.avatarText, { color: colors.secondaryForegroundContainer }]}>
              {user?.name?.charAt(0)?.toUpperCase() || "V"}
            </Text>
          )}
        </View>
        <View style={styles.profileInfo}>
          <Text style={[styles.profileName, { color: colors.foreground, fontSize: scaleFont(15) }]} numberOfLines={1}>
            {user?.name || "Volunteer"}
          </Text>
          <Text style={[styles.profileRole, { color: colors.secondary, fontSize: scaleFont(12) }]}>
            Volunteer • Profile
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
      </Pressable>

      <ScrollView style={styles.sidebarNav} showsVerticalScrollIndicator={false}>
        {navItems.map((item) => {
          const isActive = activeKey === item.key;
          const isHovered = hoveredKey === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => navigateTo(navigation, item.key, activeKey)}
              onHoverIn={() => setHoveredKey(item.key)}
              onHoverOut={() => setHoveredKey(null)}
              accessibilityRole="button"
              style={[
                styles.sidebarItem,
                isActive && { backgroundColor: colors.accentContainer },
                !isActive && isHovered && { backgroundColor: colors.backgroundContainerLow },
                Platform.OS === "web" ? { cursor: "pointer" } : null,
              ]}
            >
              <Ionicons
                name={isActive ? item.activeIcon : item.icon}
                size={20}
                color={isActive ? colors.accent : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.sidebarText,
                  {
                    color: isActive ? colors.accentForegroundContainer : colors.mutedForeground,
                    fontWeight: isActive ? "700" : "500",
                    fontSize: scaleFont(15),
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
            onPress={() =>
              navigation.navigate("VolunteerActiveDelivery", { orderId: activeDelivery._id })
            }
            accessibilityRole="button"
            style={[
              styles.activeDeliveryItem,
              {
                backgroundColor: colors.secondaryContainer,
                borderColor: colors.secondary,
              },
            ]}
          >
            <Ionicons name="bicycle" size={20} color={colors.secondary} />
            <Text style={[styles.sidebarText, { color: colors.secondaryForegroundContainer, fontWeight: "700" }]}>
              Active Delivery
            </Text>
          </Pressable>
        )}
      </ScrollView>

      <View style={[styles.sidebarFooter, { borderTopColor: colors.borderVariant }]}>
        <Pressable
          onPress={() => navigateTo(navigation, "MyProfile", activeKey)}
          onHoverIn={() => setHoveredKey("MyProfile")}
          onHoverOut={() => setHoveredKey(null)}
          accessibilityRole="button"
          style={[
            styles.sidebarItem,
            isProfileActive && { backgroundColor: colors.accentContainer },
            !isProfileActive && hoveredKey === "MyProfile" && { backgroundColor: colors.backgroundContainerLow },
            Platform.OS === "web" ? { cursor: "pointer" } : null,
          ]}
        >
          <Ionicons
            name={isProfileActive ? "person" : "person-outline"}
            size={20}
            color={isProfileActive ? colors.accent : colors.mutedForeground}
          />
          <Text
            style={[
              styles.sidebarText,
              {
                color: isProfileActive ? colors.accentForegroundContainer : colors.mutedForeground,
                fontWeight: isProfileActive ? "700" : "500",
                fontSize: scaleFont(15),
              },
            ]}
          >
            My Profile
          </Text>
        </Pressable>

        <Pressable
          onPress={openAccessibilityModal}
          onHoverIn={() => setHoveredKey("a11y")}
          onHoverOut={() => setHoveredKey(null)}
          accessibilityRole="button"
          style={[
            styles.sidebarItem,
            hoveredKey === "a11y" && { backgroundColor: colors.backgroundContainerLow },
            Platform.OS === "web" ? { cursor: "pointer" } : null,
          ]}
        >
          <Ionicons name="accessibility-outline" size={20} color={colors.mutedForeground} />
          <Text style={[styles.sidebarText, { color: colors.mutedForeground, fontWeight: "500", fontSize: scaleFont(15) }]}>
            Text Size & Contrast
          </Text>
        </Pressable>

        <Pressable
          onPress={logout}
          onHoverIn={() => setHoveredKey("logout")}
          onHoverOut={() => setHoveredKey(null)}
          accessibilityRole="button"
          style={[
            styles.sidebarItem,
            hoveredKey === "logout" && { backgroundColor: colors.errorContainer },
            Platform.OS === "web" ? { cursor: "pointer" } : null,
          ]}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={[styles.sidebarText, { color: colors.error, fontWeight: "600", fontSize: scaleFont(15) }]}>
            Sign Out
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export function VolunteerMobileBottomBar({ navigation, activeKey, activeDelivery }) {
  const { showBottomBar } = useResponsive();
  const { colors } = useAccessibility();
  const [menuOpen, setMenuOpen] = useState(false);
  if (!showBottomBar) return null;

  const primaryTabs = [
    { key: "VolunteerDashboard", label: "Home", icon: "home-outline", activeIcon: "home" },
    { key: "AvailableRequests", label: "Find", icon: "search-outline", activeIcon: "search" },
    { key: "MyTasks", label: "Tasks", icon: "checkmark-circle-outline", activeIcon: "checkmark-circle" },
    activeDelivery
      ? { key: "VolunteerActiveDelivery", label: "Order", icon: "bicycle", activeIcon: "bicycle", params: { orderId: activeDelivery._id }, highlight: true }
      : { key: "CommunityScreen", label: "Groups", icon: "newspaper-outline", activeIcon: "newspaper" },
  ];
  const isInMenu = !primaryTabs.some((t) => t.key === activeKey);

  return (
    <>
      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.borderVariant }]}>
        <View style={styles.bottomBarRow}>
          {primaryTabs.map((item) => {
            const isActive = activeKey === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                onPress={() =>
                  item.params
                    ? navigation?.navigate(item.key, item.params)
                    : navigateTo(navigation, item.key, activeKey)
                }
                accessibilityRole="button"
                style={styles.bottomTab}
              >
                <View
                  style={[
                    styles.bottomTabIconContainer,
                    item.highlight
                      ? { backgroundColor: colors.secondary }
                      : isActive && { backgroundColor: colors.accentContainer },
                  ]}
                >
                  <Ionicons
                    name={isActive ? item.activeIcon : item.icon}
                    size={21}
                    color={item.highlight ? "#FFFFFF" : isActive ? colors.accent : colors.mutedForeground}
                  />
                </View>
                <Text
                  style={[
                    styles.bottomTabLabel,
                    { color: item.highlight ? colors.secondary : isActive ? colors.accent : colors.mutedForeground },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity
            onPress={() => setMenuOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Open navigation menu"
            style={styles.bottomTab}
          >
            <View style={[styles.bottomTabIconContainer, (menuOpen || isInMenu) && { backgroundColor: colors.accentContainer }]}>
              <Ionicons name="menu" size={22} color={menuOpen || isInMenu ? colors.accent : colors.mutedForeground} />
            </View>
            <Text style={[styles.bottomTabLabel, { color: menuOpen || isInMenu ? colors.accent : colors.mutedForeground }]}>
              Menu
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <MobileMenuDrawer
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        navigation={navigation}
        activeKey={activeKey}
        navItems={navItems}
        hubLabel="Volunteer Hub"
        roleLabel="Volunteer"
        accentColorKey="secondary"
        accentTintKey="secondaryContainer"
        accentTextKey="secondaryForegroundContainer"
        activeDelivery={activeDelivery}
      />
    </>
  );
}

const styles = StyleSheet.create({
  sidebar: { width: 260, borderRightWidth: 1 },
  sidebarHeader: { padding: 20, borderBottomWidth: 1 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoBadge: { width: 32, height: 32, borderRadius: kineticRadii.sm, alignItems: "center", justifyContent: "center" },
  logo: { fontFamily: displayFontFamily, fontSize: 19, fontWeight: "800" },
  hub: { fontFamily: appFontFamily, fontSize: 13, fontWeight: "600", marginTop: 4, marginLeft: 40 },
  profileSection: { padding: 14, borderBottomWidth: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: { width: 42, height: 42, borderRadius: kineticRadii.full, justifyContent: "center", alignItems: "center", overflow: "hidden" },
  avatarImage: { width: "100%", height: "100%" },
  avatarText: { fontFamily: displayFontFamily, fontSize: 17, fontWeight: "700" },
  profileInfo: { flex: 1 },
  profileName: { fontFamily: appFontFamily, fontWeight: "700" },
  profileRole: { fontFamily: appFontFamily, fontWeight: "600", marginTop: 1 },
  sidebarNav: { flex: 1, padding: 12 },
  sidebarFooter: { padding: 12, borderTopWidth: 1 },
  sidebarItem: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 11, borderRadius: kineticRadii.md, marginBottom: 3, gap: 12, minHeight: 44 },
  activeDeliveryItem: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 11, borderRadius: kineticRadii.md, marginTop: 10, gap: 12, borderWidth: 1.5 },
  sidebarText: { fontFamily: appFontFamily },
  bottomBar: { borderTopWidth: 1, paddingVertical: 6 },
  bottomBarRow: { flexDirection: "row", justifyContent: "space-around", alignItems: "center", paddingHorizontal: 4 },
  bottomTab: { flex: 1, alignItems: "center", paddingVertical: 4, paddingHorizontal: 2 },
  bottomTabIconContainer: { width: 44, height: 30, borderRadius: kineticRadii.full, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  bottomTabLabel: { fontFamily: appFontFamily, fontSize: 11, fontWeight: "600", textAlign: "center" },
});
