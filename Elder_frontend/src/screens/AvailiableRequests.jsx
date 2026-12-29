import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import api from "../api";
import { useAccessibility } from "../context/AccessibilityContext";
import KineticCard from "../components/KineticCard";
import KineticButton from "../components/KineticButton";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
} from "../theme/kineticTokens";

const TYPE_META = {
  medicine: { icon: "medkit", label: "Medicine", tintKey: "accentContainer", colorKey: "accent" },
  food: { icon: "basket", label: "Food & Groceries", tintKey: "secondaryContainer", colorKey: "secondary" },
  emergency: { icon: "alert-circle", label: "Emergency", tintKey: "errorContainer", colorKey: "error" },
};

export default function AvailableRequests() {
  const { colors, scaleFont } = useAccessibility();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const fetchRequests = useCallback(async () => {
    try {
      const res = await api.get("/volunteer/requests");
      setRequests(res.data || []);
    } catch (err) {
      console.error("FETCH REQUESTS ERROR:", err.response?.data || err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const acceptRequest = async (id) => {
    try {
      setProcessingId(id);
      await api.post(`/volunteer/accept/${id}`, {});
      if (Platform.OS === "web") {
        window.alert("Request accepted! You can track it inside My Tasks.");
      } else {
        Alert.alert("Success", "Request accepted!");
      }
      setRequests((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      console.error("ACCEPT ERROR:", err.response?.data || err);
      if (Platform.OS === "web") window.alert("Failed to accept request");
      else Alert.alert("Error", "Failed to accept request");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={requests}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchRequests();
            }}
            tintColor={colors.accent}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(26) }]}>
              Available Help Requests
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              Accept a request from a senior near you to lend a helping hand.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <KineticCard variant="filled" style={styles.emptyCard}>
            <Ionicons name="checkmark-done-circle-outline" size={44} color={colors.accent} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
              All caught up!
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              There are no open help requests right now. Pull to refresh anytime.
            </Text>
          </KineticCard>
        }
        renderItem={({ item }) => {
          const typeKey = item.type?.toLowerCase();
          const meta = TYPE_META[typeKey] || {
            icon: "help-buoy",
            label: item.type ? item.type.charAt(0).toUpperCase() + item.type.slice(1) : "Request",
            tintKey: "accentContainer",
            colorKey: "accent",
          };
          const isUrgent = typeKey === "emergency";

          return (
            <KineticCard
              style={[
                styles.card,
                isUrgent && { borderColor: colors.error, borderWidth: 1.5 },
              ]}
            >
              <View style={styles.topRow}>
                <View style={styles.typeRow}>
                  <View style={[styles.iconWrap, { backgroundColor: colors[meta.tintKey] }]}>
                    <Ionicons name={meta.icon} size={20} color={colors[meta.colorKey]} />
                  </View>
                  <Text style={[styles.type, { color: colors.foreground, fontSize: scaleFont(18) }]}>
                    {meta.label}
                  </Text>
                </View>

                {isUrgent && (
                  <View style={[styles.urgentBadge, { backgroundColor: colors.errorContainer }]}>
                    <Text style={[styles.urgentText, { color: colors.error }]}>Urgent</Text>
                  </View>
                )}
              </View>

              <Text style={[styles.description, { color: colors.foreground, fontSize: scaleFont(16) }]}>
                {item.description}
              </Text>

              <View style={[styles.metaBox, { backgroundColor: colors.backgroundContainerLow }]}>
                <View style={styles.metaRow}>
                  <Ionicons name="person-outline" size={16} color={colors.mutedForeground} />
                  <Text style={[styles.info, { color: colors.foreground, fontSize: scaleFont(14) }]}>
                    {item.elder?.name || item.elder?.email || "N/A"}
                  </Text>
                </View>
                <View style={styles.metaRow}>
                  <Ionicons name="call-outline" size={16} color={colors.accent} />
                  <Text style={[styles.info, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                    {item.elder?.phone || "No phone provided"}
                  </Text>
                </View>
              </View>

              <KineticButton
                title={processingId === item._id ? "Accepting..." : "Accept Request"}
                onPress={() => acceptRequest(item._id)}
                disabled={processingId === item._id}
                variant="filled"
                icon={<Ionicons name="hand-left" size={18} color="#FFFFFF" />}
                style={isUrgent ? { backgroundColor: colors.error } : undefined}
              />
            </KineticCard>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 20, maxWidth: 820, width: "100%", alignSelf: "center", flexGrow: 1 },
  headerBlock: { marginBottom: 20 },
  heading: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 4 },
  subheading: { fontFamily: appFontFamily, lineHeight: 22 },
  card: { padding: 20, marginBottom: 14 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  typeRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconWrap: { width: 40, height: 40, borderRadius: kineticRadii.md, alignItems: "center", justifyContent: "center" },
  type: { fontFamily: displayFontFamily, fontWeight: "700" },
  urgentBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: kineticRadii.full },
  urgentText: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "700" },
  description: { fontFamily: appFontFamily, lineHeight: 24, marginBottom: 14 },
  metaBox: { padding: 12, borderRadius: kineticRadii.md, gap: 6, marginBottom: 16 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  info: { fontFamily: appFontFamily, fontWeight: "500" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyCard: { alignItems: "center", padding: 36, gap: 8, marginTop: 12 },
  emptyTitle: { fontFamily: displayFontFamily, fontWeight: "700" },
  emptyText: { fontFamily: appFontFamily, textAlign: "center", lineHeight: 22 },
});
