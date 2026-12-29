import { useContext, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import api from "../api";
import { useFocusEffect } from "@react-navigation/native";
import useResponsive from "../hooks/useResponsive";
import KineticCard from "../components/KineticCard";
import KineticButton from "../components/KineticButton";
import { appFontFamily, displayFontFamily, kineticRadii } from "../theme/kineticTokens";

export default function VolunteerDashboard({ navigation }) {
  const { user } = useContext(AuthContext);
  const { colors, scaleFont } = useAccessibility();

  const [available, setAvailable] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [activeDelivery, setActiveDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [nearestNGOs, setNearestNGOs] = useState([]);
  const responsive = useResponsive();

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);

      const fetchOne = async (url) => {
        try {
          const res = await api.get(url);
          return res.data;
        } catch (err) {
          const status = err.response?.status;
          const msg = err.response?.data?.message || err.message;
          console.warn(`FETCH ERROR [${url}]: Status ${status} - ${msg}`);
          return null;
        }
      };

      const [availableData, tasksData, deliveriesData, activeData, historyData, ngosData] =
        await Promise.all([
          fetchOne("/volunteer/requests"),
          fetchOne("/volunteer/tasks"),
          fetchOne("/delivery/available"),
          fetchOne("/delivery/active"),
          fetchOne("/delivery/history"),
          fetchOne("/volunteer/ngos"),
        ]);

      if (availableData) setAvailable(availableData);
      if (deliveriesData) setDeliveries(deliveriesData);
      if (activeData) setActiveDelivery(activeData);
      if (ngosData) setNearestNGOs(ngosData);

      const completedRegular = (tasksData || [])
        .filter((t) => t.status?.toLowerCase() === "completed")
        .map((t) => ({ ...t, displayType: t.type }));

      const completedDeliveries = (historyData || []).map((d) => ({
        _id: d._id,
        displayType: d.category === "medicine" ? "Medicine Delivery" : "Grocery Delivery",
        description: `Delivered to ${d.elder?.name || "Elder"} at ${d.deliveryAddress}`,
        status: d.status,
        updatedAt: d.updatedAt,
      }));

      const completedTasks = [...completedRegular, ...completedDeliveries].sort(
        (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
      );
      setCompleted(completedTasks);
    } catch (err) {
      console.log("DASHBOARD ERROR:", err.response?.data || err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchDashboard();
    }, [fetchDashboard])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboard(true);
  };

  const acceptDelivery = async (deliveryId) => {
    try {
      await api.post(`/delivery/accept/${deliveryId}`, {});
      navigation.navigate("VolunteerActiveDelivery", { orderId: deliveryId });
    } catch (err) {
      console.error("ACCEPT DELIVERY ERROR:", err);
      const msg = "Failed to accept delivery";
      Platform.OS === "web" ? alert(msg) : Alert.alert("Error", msg);
    }
  };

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
          <View style={styles.headerBlock}>
            <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(28) }]}>
              Welcome, {user?.name || "Volunteer"}
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
              Browse nearby help requests and track your impact.
            </Text>
          </View>

          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color={colors.accent} />
            </View>
          ) : (
            <>
              {/* Stats */}
              <View style={styles.statsGrid}>
                <StatCard
                  title="Available Tasks"
                  value={available.length}
                  color={colors.accent}
                  tint={colors.accentContainer}
                  icon="hand-left"
                  onPress={() => navigation.navigate("AvailableRequests")}
                  isMobile={responsive.isMobile}
                  colors={colors}
                  scaleFont={scaleFont}
                />
                <StatCard
                  title="Completed Tasks"
                  value={completed.length}
                  color={colors.success}
                  tint={colors.successContainer}
                  icon="checkmark-circle"
                  onPress={() => navigation.navigate("MyTasks")}
                  isMobile={responsive.isMobile}
                  colors={colors}
                  scaleFont={scaleFont}
                />
                <StatCard
                  title="Pending Deliveries"
                  value={deliveries.length}
                  color={colors.secondary}
                  tint={colors.secondaryContainer}
                  icon="bicycle"
                  isMobile={responsive.isMobile}
                  colors={colors}
                  scaleFont={scaleFont}
                />
              </View>

              {/* Active Delivery Banner */}
              {activeDelivery && (
                <TouchableOpacity
                  style={[styles.activeDeliveryBanner, { backgroundColor: colors.accent }]}
                  onPress={() =>
                    navigation.navigate("VolunteerActiveDelivery", {
                      orderId: activeDelivery._id,
                    })
                  }
                  accessibilityRole="button"
                >
                  <View style={styles.activeBannerLeft}>
                    <View style={styles.activeBannerIconWrap}>
                      <Ionicons name="bicycle" size={24} color={colors.accent} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.activeBannerTitle, { fontSize: scaleFont(17) }]}>
                        Active Delivery in Progress
                      </Text>
                      <Text style={[styles.activeBannerDesc, { fontSize: scaleFont(14) }]}>
                        {activeDelivery.category === "medicine" ? "Medicine" : "Grocery"} •{" "}
                        {activeDelivery.items?.length} items • {activeDelivery.status?.replace(/_/g, " ")}
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="arrow-forward" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              )}

              {/* Available Deliveries */}
              {deliveries.length > 0 && (
                <>
                  <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
                    Available Deliveries
                  </Text>
                  {deliveries.slice(0, 5).map((delivery) => {
                    const isUrgent = delivery.items?.some((i) => i.urgent);
                    return (
                      <KineticCard key={delivery._id} style={styles.itemCard}>
                        <View style={styles.cardHeaderRow}>
                          <View style={[styles.badge, { backgroundColor: colors.accentContainer }]}>
                            <Ionicons
                              name={delivery.category === "medicine" ? "medkit" : "basket"}
                              size={15}
                              color={colors.accent}
                            />
                            <Text style={[styles.badgeText, { color: colors.accentForegroundContainer }]}>
                              {delivery.category === "medicine" ? "Medicine" : "Grocery"}
                            </Text>
                          </View>
                          <View style={styles.headerRightTags}>
                            <Text style={[styles.itemCount, { color: colors.mutedForeground }]}>
                              {delivery.items?.length} items
                            </Text>
                            {isUrgent && (
                              <View style={[styles.badge, { backgroundColor: colors.errorContainer }]}>
                                <Text style={[styles.badgeText, { color: colors.error }]}>Urgent</Text>
                              </View>
                            )}
                          </View>
                        </View>

                        <View style={styles.metaRow}>
                          <Ionicons name="location-outline" size={16} color={colors.mutedForeground} />
                          <Text style={[styles.metaText, { color: colors.mutedForeground, fontSize: scaleFont(14) }]} numberOfLines={1}>
                            {delivery.deliveryAddress}
                          </Text>
                        </View>

                        {delivery.elder && (
                          <View style={[styles.metaRow, { marginBottom: 14 }]}>
                            <Ionicons name="person-outline" size={16} color={colors.foreground} />
                            <Text style={[styles.metaText, { color: colors.foreground, fontSize: scaleFont(15), fontWeight: "600" }]}>
                              {delivery.elder.name}
                            </Text>
                          </View>
                        )}

                        <KineticButton
                          title="Accept Delivery"
                          variant="filled"
                          onPress={() => acceptDelivery(delivery._id)}
                          iconRight={<Ionicons name="arrow-forward" size={18} color="#FFFFFF" />}
                        />
                      </KineticCard>
                    );
                  })}
                </>
              )}

              {/* Nearby NGOs */}
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
                Nearby Partner NGOs
              </Text>
              <View style={styles.listGap}>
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
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={[styles.ngoName, { color: colors.foreground, fontSize: scaleFont(17) }]}>
                          {ngo.name}
                        </Text>
                        <Text style={[styles.ngoAddress, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                          {ngo.address || "Address not provided"}
                        </Text>
                      </View>
                      <View style={[styles.viewBadge, { backgroundColor: colors.accentContainer }]}>
                        <Text style={[styles.viewBadgeText, { color: colors.accentForegroundContainer }]}>
                          View
                        </Text>
                      </View>
                    </KineticCard>
                  ))
                ) : (
                  <KineticCard variant="filled" style={styles.emptyCard}>
                    <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                      No NGOs found in your city yet.
                    </Text>
                  </KineticCard>
                )}
              </View>

              {/* Quick Requests */}
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
                Open Help Requests
              </Text>
              <View style={styles.listGap}>
                {available.slice(0, 3).map((item) => (
                  <KineticCard
                    key={item._id}
                    style={styles.quickCard}
                    onPress={() => navigation.navigate("AvailableRequests")}
                  >
                    <Text style={[styles.quickTitle, { color: colors.accent, fontSize: scaleFont(16) }]}>
                      {item.type ? item.type.charAt(0).toUpperCase() + item.type.slice(1) : "Request"}
                    </Text>
                    <Text style={[styles.quickDesc, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                      {item.description}
                    </Text>
                  </KineticCard>
                ))}
                {available.length === 0 && (
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                    No available requests right now.
                  </Text>
                )}
              </View>

              {/* Recent Activity */}
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
                Recent Completed Work
              </Text>
              <View style={[styles.listGap, { marginBottom: 24 }]}>
                {completed.slice(0, 3).map((item) => (
                  <KineticCard key={item._id} style={styles.quickCard}>
                    <View style={styles.cardHeaderRow}>
                      <Text style={[styles.activityTitle, { color: colors.foreground, fontSize: scaleFont(16) }]}>
                        {item.displayType || item.type}
                      </Text>
                      <View style={[styles.badge, { backgroundColor: colors.successContainer }]}>
                        <Text style={[styles.badgeText, { color: colors.success }]}>Completed</Text>
                      </View>
                    </View>
                    <Text style={[styles.quickDesc, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                      {item.description}
                    </Text>
                  </KineticCard>
                ))}
                {completed.length === 0 && (
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                    No completed tasks yet.
                  </Text>
                )}
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const StatCard = ({ title, value, color, tint, icon, onPress, isMobile, colors, scaleFont }) => (
  <View style={{ width: isMobile ? "100%" : "31.5%", flexGrow: 1, minWidth: 160 }}>
    <KineticCard
      style={[styles.statCard, { borderTopColor: color, borderTopWidth: 4 }]}
      onPress={onPress}
    >
      <View style={styles.statTopRow}>
        <Text style={[styles.statTitle, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
          {title}
        </Text>
        <View style={[styles.statIconWrap, { backgroundColor: tint }]}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
      </View>
      <Text style={[styles.statNumber, { color: colors.foreground, fontSize: scaleFont(32) }]}>
        {value}
      </Text>
    </KineticCard>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  layout: { flex: 1 },
  content: { flex: 1 },
  contentContainer: { maxWidth: 1120, width: "100%", alignSelf: "center" },
  headerBlock: { marginBottom: 24 },
  heading: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 6 },
  subheading: { fontFamily: appFontFamily },
  loadingWrap: { paddingVertical: 60, alignItems: "center" },

  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 14, marginBottom: 26 },
  statCard: { padding: 18 },
  statTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  statIconWrap: { width: 34, height: 34, borderRadius: kineticRadii.full, alignItems: "center", justifyContent: "center" },
  statTitle: { fontFamily: appFontFamily, fontWeight: "600" },
  statNumber: { fontFamily: displayFontFamily, fontWeight: "800" },

  activeDeliveryBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: kineticRadii.lg,
    padding: 18,
    marginBottom: 24,
  },
  activeBannerLeft: { flexDirection: "row", alignItems: "center", gap: 14, flex: 1 },
  activeBannerIconWrap: { width: 44, height: 44, borderRadius: kineticRadii.full, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
  activeBannerTitle: { fontFamily: displayFontFamily, color: "#FFFFFF", fontWeight: "700" },
  activeBannerDesc: { fontFamily: appFontFamily, color: "rgba(255,255,255,0.92)", marginTop: 2 },

  sectionTitle: { fontFamily: displayFontFamily, fontWeight: "700", marginBottom: 12, marginTop: 8 },
  listGap: { gap: 12, marginBottom: 24 },
  itemCard: { padding: 18, marginBottom: 12 },
  cardHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 },
  headerRightTags: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: kineticRadii.full },
  badgeText: { fontFamily: appFontFamily, fontSize: 13, fontWeight: "700" },
  itemCount: { fontFamily: appFontFamily, fontSize: 13, fontWeight: "600" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  metaText: { fontFamily: appFontFamily, flex: 1 },

  ngoCard: { flexDirection: "row", alignItems: "center", padding: 16, gap: 14 },
  ngoAvatar: { width: 48, height: 48, borderRadius: kineticRadii.full, justifyContent: "center", alignItems: "center", overflow: "hidden" },
  ngoImage: { width: "100%", height: "100%" },
  ngoAvatarText: { fontFamily: displayFontFamily, fontSize: 20, fontWeight: "700" },
  ngoName: { fontFamily: displayFontFamily, fontWeight: "700" },
  ngoAddress: { fontFamily: appFontFamily },
  viewBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: kineticRadii.full },
  viewBadgeText: { fontFamily: appFontFamily, fontSize: 13, fontWeight: "700" },

  quickCard: { padding: 18 },
  quickTitle: { fontFamily: displayFontFamily, fontWeight: "700", marginBottom: 4 },
  quickDesc: { fontFamily: appFontFamily, lineHeight: 21 },
  activityTitle: { fontFamily: displayFontFamily, fontWeight: "700" },

  emptyCard: { padding: 20, alignItems: "center" },
  emptyText: { fontFamily: appFontFamily, fontSize: 15 },
});
