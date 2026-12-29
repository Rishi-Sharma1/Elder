import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import api from "../api";
import { useAccessibility } from "../context/AccessibilityContext";
import KineticCard from "../components/KineticCard";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
} from "../theme/kineticTokens";

export default function NGOVolunteers() {
  const { colors, scaleFont } = useAccessibility();
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchVolunteers = useCallback(async () => {
    try {
      const res = await api.get("/ngo/volunteers");
      setVolunteers(res.data || []);
    } catch (err) {
      console.error("FETCH NGO VOLUNTEERS ERROR:", err.response?.data || err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchVolunteers();
  }, [fetchVolunteers]);

  const getStatusMeta = (status) => {
    const lower = status?.toLowerCase();
    if (lower === "approved" || lower === "verified") {
      return { bg: colors.successContainer, text: colors.success, label: "Verified" };
    }
    if (lower === "rejected") {
      return { bg: colors.errorContainer, text: colors.error, label: "Rejected" };
    }
    if (lower === "pending") {
      return { bg: colors.secondaryContainer, text: colors.secondaryForegroundContainer, label: "Pending" };
    }
    return { bg: colors.backgroundContainerHigh, text: colors.mutedForeground, label: "Not Verified" };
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
        data={volunteers}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchVolunteers();
            }}
            tintColor={colors.accent}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(26) }]}>
              Volunteers
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              View registered volunteers and their ID verification status.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <KineticCard variant="filled" style={styles.emptyCard}>
            <Ionicons name="people-outline" size={44} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
              No volunteers registered yet
            </Text>
          </KineticCard>
        }
        renderItem={({ item }) => {
          const badge = getStatusMeta(item.verification?.status);
          return (
            <KineticCard style={styles.card}>
              <View style={styles.row}>
                <View style={[styles.avatar, { backgroundColor: colors.infoContainer }]}>
                  <Text style={[styles.avatarText, { color: colors.infoForegroundContainer }]}>
                    {item.name?.charAt(0)?.toUpperCase() || "V"}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: colors.foreground, fontSize: scaleFont(17) }]}>
                    {item.name || "Volunteer"}
                  </Text>
                  <Text style={[styles.email, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                    {item.email}
                  </Text>
                </View>

                <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.statusText, { color: badge.text }]}>
                    {badge.label}
                  </Text>
                </View>
              </View>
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
  card: { padding: 18, marginBottom: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 44, height: 44, borderRadius: kineticRadii.full, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: displayFontFamily, fontSize: 18, fontWeight: "700" },
  name: { fontFamily: displayFontFamily, fontWeight: "700", marginBottom: 2 },
  email: { fontFamily: appFontFamily },
  statusBadge: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: kineticRadii.full },
  statusText: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "700" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyCard: { alignItems: "center", padding: 36, gap: 10, marginTop: 12 },
  emptyTitle: { fontFamily: displayFontFamily, fontWeight: "700" },
});
