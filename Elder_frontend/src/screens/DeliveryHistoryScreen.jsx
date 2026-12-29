import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import api from "../api";
import useResponsive from "../hooks/useResponsive";
import { useAccessibility } from "../context/AccessibilityContext";
import KineticCard from "../components/KineticCard";
import KineticButton from "../components/KineticButton";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
} from "../theme/kineticTokens";

const statusLabels = {
  pending: "Pending",
  accepted: "Accepted",
  picked_up: "Picked Up",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function DeliveryHistoryScreen({ navigation }) {
  const responsive = useResponsive();
  const { colors, scaleFont } = useAccessibility();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");

  const getStatusStyle = (status) => {
    switch (status) {
      case "delivered":
        return { bg: colors.successContainer, text: colors.success };
      case "accepted":
      case "picked_up":
      case "out_for_delivery":
        return { bg: colors.infoContainer, text: colors.info };
      case "cancelled":
        return { bg: colors.errorContainer, text: colors.error };
      default:
        return { bg: colors.secondaryContainer, text: colors.secondaryForegroundContainer };
    }
  };

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get("/delivery/orders");
      setOrders(res.data || []);
    } catch (err) {
      console.error("FETCH DELIVERY HISTORY ERROR:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const performDelete = async (orderId) => {
    try {
      await api.delete(`/delivery/order/${orderId}`);
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
    } catch (err) {
      console.error("DELETE ORDER ERROR:", err);
      const errorMsg = err.response?.data?.message || "Failed to delete order";
      if (Platform.OS === "web") window.alert(errorMsg);
      else Alert.alert("Error", errorMsg);
    }
  };

  const handleDeleteOrder = (orderId) => {
    const title = "Delete Order";
    const message = "Are you sure you want to remove this order from your history?";
    if (Platform.OS === "web") {
      if (window.confirm(`${title}\n\n${message}`)) performDelete(orderId);
    } else {
      Alert.alert(title, message, [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => performDelete(orderId) },
      ]);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const filtered = filter === "all" ? orders : orders.filter((o) => o.category === filter);
  const activeOrders = filtered.filter((o) => !["delivered", "cancelled"].includes(o.status));
  const pastOrders = filtered.filter((o) => ["delivered", "cancelled"].includes(o.status));

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
            Loading deliveries...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.layout}>
        <ScrollView
          style={styles.content}
          contentContainerStyle={[styles.contentInner, { padding: responsive.contentPadding }]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
          }
        >
          <View style={styles.headerBlock}>
            <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(28) }]}>
              My Deliveries
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
              Track active medicine and grocery orders or view past deliveries.
            </Text>
          </View>

          {/* Filter Tabs */}
          <View style={styles.filterRow}>
            {[
              { key: "all", label: "All", icon: "list" },
              { key: "medicine", label: "Medicine", icon: "medkit" },
              { key: "grocery", label: "Grocery", icon: "basket" },
            ].map((f) => {
              const active = filter === f.key;
              return (
                <TouchableOpacity
                  key={f.key}
                  style={[
                    styles.filterTab,
                    {
                      backgroundColor: active ? colors.accentContainer : colors.surface,
                      borderColor: active ? colors.accent : colors.border,
                    },
                  ]}
                  onPress={() => setFilter(f.key)}
                  accessibilityRole="button"
                >
                  <Ionicons
                    name={f.icon}
                    size={16}
                    color={active ? colors.accentForegroundContainer : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.filterText,
                      {
                        color: active ? colors.accentForegroundContainer : colors.mutedForeground,
                        fontSize: scaleFont(14),
                      },
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Stats */}
          <View style={[styles.statsRow, { flexDirection: responsive.isMobile ? "column" : "row" }]}>
            {[
              { title: "Total Orders", value: filtered.length, color: colors.accent },
              { title: "Active", value: activeOrders.length, color: colors.info },
              { title: "Delivered", value: pastOrders.filter((o) => o.status === "delivered").length, color: colors.success },
            ].map((s) => (
              <KineticCard key={s.title} style={[styles.statCard, { borderTopColor: s.color, borderTopWidth: 4 }]}>
                <Text style={[styles.statTitle, { color: colors.mutedForeground, fontSize: scaleFont(13) }]}>
                  {s.title}
                </Text>
                <Text style={[styles.statValue, { color: colors.foreground, fontSize: scaleFont(28) }]}>
                  {s.value}
                </Text>
              </KineticCard>
            ))}
          </View>

          {activeOrders.length > 0 && (
            <>
              <SectionHeader title="Active Deliveries" icon="bicycle" count={activeOrders.length} colors={colors} scaleFont={scaleFont} />
              {activeOrders.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  colors={colors}
                  scaleFont={scaleFont}
                  statusStyle={getStatusStyle(order.status)}
                  onPress={() => navigation.navigate("DeliveryTrackingScreen", { orderId: order._id })}
                  isActive
                />
              ))}
            </>
          )}

          {pastOrders.length > 0 && (
            <>
              <SectionHeader title="Past Orders" icon="cube" count={pastOrders.length} colors={colors} scaleFont={scaleFont} />
              {pastOrders.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  colors={colors}
                  scaleFont={scaleFont}
                  statusStyle={getStatusStyle(order.status)}
                  onPress={() => navigation.navigate("DeliveryTrackingScreen", { orderId: order._id })}
                  onDelete={() => handleDeleteOrder(order._id)}
                />
              ))}
            </>
          )}

          {filtered.length === 0 && (
            <KineticCard variant="filled" style={styles.emptyState}>
              <Ionicons name="bag-outline" size={44} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.foreground, fontSize: scaleFont(18) }]}>
                No delivery orders yet
              </Text>
              <KineticButton
                title="Place Your First Order"
                onPress={() => navigation.navigate("DeliveryOrderScreen")}
                style={{ marginTop: 8 }}
              />
            </KineticCard>
          )}

          <View style={{ height: responsive.showBottomBar ? 32 : 24 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const SectionHeader = ({ title, icon, count, colors, scaleFont }) => (
  <View style={styles.sectionHeader}>
    <View style={[styles.sectionIconWrap, { backgroundColor: colors.accentContainer }]}>
      <Ionicons name={icon} size={17} color={colors.accent} />
    </View>
    <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(19) }]}>
      {title}
    </Text>
    <View style={[styles.countBadge, { backgroundColor: colors.accentContainer }]}>
      <Text style={[styles.countText, { color: colors.accentForegroundContainer }]}>{count}</Text>
    </View>
  </View>
);

const OrderCard = ({ order, onPress, onDelete, isActive, colors, scaleFont, statusStyle }) => {
  const itemCount = order.items?.length || 0;
  const urgentCount = order.items?.filter((i) => i.urgent).length || 0;

  return (
    <KineticCard
      style={[
        styles.orderCard,
        isActive && { borderColor: colors.accent, borderWidth: 1.5 },
      ]}
      onPress={onPress}
    >
      <View style={[styles.orderCardHeader, onDelete && { paddingRight: 36 }]}>
        <View style={styles.orderCategoryBadge}>
          <Ionicons
            name={order.category === "medicine" ? "medkit" : "basket"}
            size={18}
            color={order.category === "medicine" ? colors.accent : colors.secondary}
          />
          <Text style={[styles.orderCategoryText, { color: colors.foreground, fontSize: scaleFont(16) }]}>
            {order.category ? order.category.charAt(0).toUpperCase() + order.category.slice(1) : "Order"}
          </Text>
        </View>

        <View style={[styles.statusPill, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.statusText, { color: statusStyle.text }]}>
            {statusLabels[order.status] || order.status}
          </Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <Ionicons name="location-outline" size={16} color={colors.mutedForeground} />
        <Text style={[styles.orderAddress, { color: colors.mutedForeground, fontSize: scaleFont(14) }]} numberOfLines={1}>
          {order.deliveryAddress}
        </Text>
      </View>

      <View style={styles.orderMeta}>
        <Text style={[styles.orderMetaText, { color: colors.mutedForeground, fontSize: scaleFont(13) }]}>
          {itemCount} item{itemCount !== 1 ? "s" : ""}
          {urgentCount > 0 ? ` • ${urgentCount} urgent` : ""}
        </Text>
        <Text style={[styles.orderMetaText, { color: colors.mutedForeground, fontSize: scaleFont(13) }]}>
          {new Date(order.createdAt).toLocaleDateString()}
        </Text>
      </View>

      {order.volunteer && (
        <View style={[styles.orderVolunteer, { borderTopColor: colors.borderVariant }]}>
          <Ionicons name="person-outline" size={15} color={colors.accent} />
          <Text style={[styles.orderVolunteerText, { color: colors.accent, fontSize: scaleFont(14) }]}>
            {order.volunteer.name || "Volunteer assigned"}
          </Text>
        </View>
      )}

      {isActive && (
        <View style={[styles.trackBtn, { backgroundColor: colors.accentContainer }]}>
          <Text style={[styles.trackBtnText, { color: colors.accentForegroundContainer }]}>
            Track Delivery
          </Text>
          <Ionicons name="arrow-forward" size={16} color={colors.accentForegroundContainer} />
        </View>
      )}

      {onDelete && (
        <TouchableOpacity
          style={[styles.absDeleteBtn, { backgroundColor: colors.errorContainer }]}
          onPress={onDelete}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Delete order"
        >
          <Ionicons name="close" size={16} color={colors.error} />
        </TouchableOpacity>
      )}
    </KineticCard>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  layout: { flex: 1 },
  content: { flex: 1 },
  contentInner: { maxWidth: 1020, width: "100%", alignSelf: "center" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12 },
  loadingText: { fontFamily: appFontFamily, fontSize: 16 },
  headerBlock: { marginBottom: 20 },
  heading: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 4 },
  subheading: { fontFamily: appFontFamily, lineHeight: 22 },

  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 },
  filterTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: kineticRadii.full,
    borderWidth: 1.5,
  },
  filterText: { fontFamily: appFontFamily, fontWeight: "700" },

  statsRow: { gap: 12, marginBottom: 24 },
  statCard: { flex: 1, padding: 18 },
  statTitle: { fontFamily: appFontFamily, fontWeight: "600", marginBottom: 6 },
  statValue: { fontFamily: displayFontFamily, fontWeight: "800" },

  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12, marginTop: 6 },
  sectionIconWrap: { width: 32, height: 32, borderRadius: kineticRadii.sm, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontFamily: displayFontFamily, fontWeight: "700", flex: 1 },
  countBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: kineticRadii.full },
  countText: { fontFamily: appFontFamily, fontSize: 13, fontWeight: "700" },

  orderCard: { padding: 18, marginBottom: 12, position: "relative" },
  orderCardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 },
  orderCategoryBadge: { flexDirection: "row", alignItems: "center", gap: 8 },
  orderCategoryText: { fontFamily: displayFontFamily, fontWeight: "700" },
  statusPill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: kineticRadii.full },
  statusText: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "700" },
  absDeleteBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  orderAddress: { fontFamily: appFontFamily, flex: 1 },
  orderMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  orderMetaText: { fontFamily: appFontFamily },
  orderVolunteer: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10, paddingTop: 10, borderTopWidth: 1 },
  orderVolunteerText: { fontFamily: appFontFamily, fontWeight: "600" },
  trackBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: kineticRadii.md,
  },
  trackBtnText: { fontFamily: appFontFamily, fontWeight: "700", fontSize: 14 },

  emptyState: { alignItems: "center", padding: 36, gap: 10 },
  emptyText: { fontFamily: displayFontFamily, fontWeight: "700" },
});
