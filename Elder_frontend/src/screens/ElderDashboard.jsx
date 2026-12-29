import { useContext, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import api from "../api";
import useResponsive from "../hooks/useResponsive";
import KineticCard from "../components/KineticCard";
import { appFontFamily, displayFontFamily, kineticRadii } from "../theme/kineticTokens";

export default function ElderDashboard({ navigation }) {
  const { user } = useContext(AuthContext);
  const { colors, scaleFont } = useAccessibility();
  const responsive = useResponsive();

  const [requests, setRequests] = useState([]);
  const [nearestNGOs, setNearestNGOs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      const reqsRes = await api.get("/elder/requests");
      setRequests(reqsRes.data);

      try {
        const ngosRes = await api.get("/elder/nearest-ngos");
        setNearestNGOs(ngosRes.data);
      } catch (ngoErr) {
        console.warn("NEAREST NGOS ERROR:", ngoErr.message);
        setNearestNGOs([]);
      }
    } catch (err) {
      console.error("ELDER DASHBOARD ERROR (Requests):", err.message || err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchRequests();
    }, [fetchRequests])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
            Loading your dashboard...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const pendingCount = requests.filter((r) => r.status?.toLowerCase() === "pending").length;
  const completedCount = requests.filter((r) => r.status?.toLowerCase() === "completed").length;
  const assignedCount = requests.filter((r) => r.status?.toLowerCase() === "assigned").length;

  const stats = [
    { title: "Total Requests", value: requests.length, color: colors.accent, tint: colors.accentContainer, icon: "documents" },
    { title: "Pending", value: pendingCount, color: colors.secondary, tint: colors.secondaryContainer, icon: "time" },
    { title: "Assigned", value: assignedCount, color: colors.info, tint: colors.infoContainer, icon: "person-circle" },
    { title: "Completed", value: completedCount, color: colors.success, tint: colors.successContainer, icon: "checkmark-circle" },
  ];

  const actions = [
    {
      icon: "medkit",
      title: "Request Medicine",
      desc: "Get prescriptions delivered to your door",
      color: colors.accent,
      tint: colors.accentContainer,
      onPress: () => navigation.navigate("CreateRequest", { type: "medicine" }),
    },
    {
      icon: "basket",
      title: "Order Delivery",
      desc: "Medicine and grocery essentials",
      color: colors.secondary,
      tint: colors.secondaryContainer,
      onPress: () => navigation.navigate("DeliveryOrderScreen"),
    },
    {
      icon: "chatbubbles",
      title: "AI Companion",
      desc: "Friendly 24/7 chat and guidance",
      color: colors.info,
      tint: colors.infoContainer,
      onPress: () => navigation.navigate("CompanionScreen"),
    },
    {
      icon: "location",
      title: "Track Deliveries",
      desc: "Check live status of active orders",
      color: colors.success,
      tint: colors.successContainer,
      onPress: () => navigation.navigate("DeliveryHistoryScreen"),
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.layout}>
        <ScrollView
          style={styles.content}
          contentContainerStyle={[styles.contentContainer, { padding: responsive.contentPadding }]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
          }
        >
          {/* Welcome Header */}
          <View style={styles.headerBlock}>
            <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(28) }]}>
              Welcome back, {user?.name || "Friend"}
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
              Tap any large button below to request help, order deliveries, or chat.
            </Text>
          </View>

          {/* Stat Cards */}
          <View style={styles.statsGrid}>
            {stats.map((s) => (
              <View
                key={s.title}
                style={[
                  styles.statCell,
                  responsive.isMobile
                    ? { width: "47%" }
                    : responsive.isTablet
                    ? { width: "47%" }
                    : { flex: 1 },
                ]}
              >
                <KineticCard style={[styles.statCard, { borderTopColor: s.color, borderTopWidth: 4 }]}>
                  <View style={styles.statTopRow}>
                    <Text style={[styles.statTitle, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                      {s.title}
                    </Text>
                    <View style={[styles.statIconWrap, { backgroundColor: s.tint }]}>
                      <Ionicons name={s.icon} size={18} color={s.color} />
                    </View>
                  </View>
                  <Text style={[styles.statValue, { color: colors.foreground, fontSize: scaleFont(30) }]}>
                    {s.value.toLocaleString()}
                  </Text>
                </KineticCard>
              </View>
            ))}
          </View>

          {/* Oversized Quick Actions for Seniors */}
          <SectionHeader title="Quick Actions" icon="flash" colors={colors} scaleFont={scaleFont} />
          <View style={styles.actionsGrid}>
            {actions.map((item) => (
              <View
                key={item.title}
                style={{ width: responsive.isMobile ? "100%" : "48%" }}
              >
                <KineticCard style={styles.actionCard} onPress={item.onPress}>
                  <View style={[styles.actionIconContainer, { backgroundColor: item.tint }]}>
                    <Ionicons name={item.icon} size={28} color={item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.actionTitle, { color: colors.foreground, fontSize: scaleFont(18) }]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.actionDesc, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                      {item.desc}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={22} color={colors.mutedForeground} />
                </KineticCard>
              </View>
            ))}
          </View>

          {/* Nearest Support & Partner NGOs */}
          <SectionHeader
            title="Nearest Support & Old Age Homes"
            icon="business"
            colors={colors}
            scaleFont={scaleFont}
          />
          <View style={styles.ngoList}>
            {nearestNGOs.length > 0 ? (
              nearestNGOs.map((ngo) => (
                <KineticCard
                  key={ngo._id}
                  style={styles.ngoCard}
                  onPress={() => navigation.navigate("NGOsScreen")}
                >
                  <View style={[styles.ngoAvatar, { backgroundColor: colors.infoContainer }]}>
                    {ngo.profilePhoto ? (
                      <Image source={{ uri: ngo.profilePhoto }} style={styles.ngoImage} />
                    ) : (
                      <Text style={[styles.ngoAvatarText, { color: colors.infoForegroundContainer }]}>
                        {ngo.name?.charAt(0)?.toUpperCase() || "N"}
                      </Text>
                    )}
                  </View>
                  <View style={styles.ngoInfo}>
                    <Text style={[styles.ngoName, { color: colors.foreground, fontSize: scaleFont(17) }]}>
                      {ngo.name}
                    </Text>
                    <View style={styles.ngoMetaRow}>
                      <Ionicons name="location-outline" size={15} color={colors.mutedForeground} />
                      <Text style={[styles.ngoAddress, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                        {ngo.address || "Address not provided"}
                      </Text>
                    </View>
                    {ngo.phone ? (
                      <View style={styles.ngoMetaRow}>
                        <Ionicons name="call-outline" size={15} color={colors.accent} />
                        <Text style={[styles.ngoPhone, { color: colors.accent, fontSize: scaleFont(14) }]}>
                          {ngo.phone}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </KineticCard>
              ))
            ) : (
              <KineticCard variant="filled" style={styles.emptyCard}>
                <Ionicons name="business-outline" size={32} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                  No nearby partner homes found yet. Check back soon or browse Partner NGOs.
                </Text>
              </KineticCard>
            )}
          </View>

          <View style={{ height: responsive.showBottomBar ? 32 : 24 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const SectionHeader = ({ title, icon, colors, scaleFont }) => (
  <View style={styles.sectionHeader}>
    <View style={[styles.sectionIconBadge, { backgroundColor: colors.accentContainer }]}>
      <Ionicons name={icon} size={18} color={colors.accent} />
    </View>
    <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
      {title}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12 },
  loadingText: { fontFamily: appFontFamily },
  layout: { flex: 1 },
  content: { flex: 1 },
  contentContainer: { maxWidth: 1120, width: "100%", alignSelf: "center" },
  headerBlock: { marginBottom: 24 },
  heading: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 6 },
  subheading: { fontFamily: appFontFamily, lineHeight: 23 },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    marginBottom: 28,
  },
  statCell: { minWidth: 140 },
  statCard: { padding: 18 },
  statTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  statIconWrap: { width: 32, height: 32, borderRadius: kineticRadii.full, alignItems: "center", justifyContent: "center" },
  statTitle: { fontFamily: appFontFamily, fontWeight: "600", flex: 1, paddingRight: 6 },
  statValue: { fontFamily: displayFontFamily, fontWeight: "800" },

  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14, marginTop: 6 },
  sectionIconBadge: { width: 32, height: 32, borderRadius: kineticRadii.sm, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontFamily: displayFontFamily, fontWeight: "700" },

  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 14,
    marginBottom: 28,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    gap: 14,
    minHeight: 92,
  },
  actionIconContainer: {
    width: 54,
    height: 54,
    borderRadius: kineticRadii.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTitle: { fontFamily: displayFontFamily, fontWeight: "700", marginBottom: 2 },
  actionDesc: { fontFamily: appFontFamily, lineHeight: 20 },

  ngoList: { gap: 12, marginBottom: 16 },
  ngoCard: { flexDirection: "row", padding: 18, alignItems: "center", gap: 14 },
  ngoAvatar: {
    width: 52,
    height: 52,
    borderRadius: kineticRadii.full,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  ngoImage: { width: "100%", height: "100%" },
  ngoAvatarText: { fontFamily: displayFontFamily, fontSize: 20, fontWeight: "800" },
  ngoInfo: { flex: 1, gap: 4 },
  ngoName: { fontFamily: displayFontFamily, fontWeight: "700" },
  ngoMetaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  ngoAddress: { fontFamily: appFontFamily, flex: 1 },
  ngoPhone: { fontFamily: appFontFamily, fontWeight: "600" },

  emptyCard: { alignItems: "center", padding: 28, gap: 10 },
  emptyText: { fontFamily: appFontFamily, textAlign: "center", lineHeight: 22 },
});
