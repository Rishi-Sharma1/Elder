import { useState, useCallback } from "react";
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
import { useFocusEffect } from "@react-navigation/native";
import { useAccessibility } from "../context/AccessibilityContext";
import KineticCard from "../components/KineticCard";
import KineticButton from "../components/KineticButton";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
} from "../theme/kineticTokens";

export default function NGORequests({ navigation }) {
  const { colors, scaleFont } = useAccessibility();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRequests = useCallback(async () => {
    try {
      const res = await api.get("/ngo/requests");
      setRequests(res.data || []);
    } catch (err) {
      console.error("FETCH NGO REQUESTS ERROR:", err.response?.data || err);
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

  const getStatusMeta = (status) => {
    const lower = status?.toLowerCase();
    if (lower === "completed") return { bg: colors.successContainer, text: colors.success, label: "Completed" };
    if (lower === "assigned") return { bg: colors.infoContainer, text: colors.info, label: "Assigned" };
    return { bg: colors.secondaryContainer, text: colors.secondaryForegroundContainer, label: "Pending" };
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
              Incoming Requests
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              Review requests from elders and assign verified volunteers.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <KineticCard variant="filled" style={styles.emptyCard}>
            <Ionicons name="clipboard-outline" size={44} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
              No requests available
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              New elder help requests will appear here as soon as they are submitted.
            </Text>
          </KineticCard>
        }
        renderItem={({ item }) => {
          const status = getStatusMeta(item.status);
          const typeLabel = item.type
            ? item.type.charAt(0).toUpperCase() + item.type.slice(1)
            : "Request";

          return (
            <KineticCard style={styles.card}>
              <View style={styles.topRow}>
                <Text style={[styles.type, { color: colors.foreground, fontSize: scaleFont(18) }]}>
                  {typeLabel}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                  <Text style={[styles.statusText, { color: status.text }]}>
                    {status.label}
                  </Text>
                </View>
              </View>

              <Text style={[styles.description, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                {item.description}
              </Text>

              <View style={styles.metaRow}>
                <Ionicons name="person-outline" size={16} color={colors.mutedForeground} />
                <Text style={[styles.info, { color: colors.foreground, fontSize: scaleFont(14) }]}>
                  {item.elder?.name || item.elder?.email || "Elder"}
                </Text>
              </View>

              {item.status === "pending" && (
                <KineticButton
                  title="Assign Volunteer"
                  onPress={() =>
                    navigation.navigate("AssignVolunteer", { requestId: item._id })
                  }
                  size="small"
                  style={{ marginTop: 14 }}
                  icon={<Ionicons name="person-add" size={16} color="#FFFFFF" />}
                />
              )}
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
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  type: { fontFamily: displayFontFamily, fontWeight: "700" },
  description: { fontFamily: appFontFamily, lineHeight: 23, marginBottom: 12 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  info: { fontFamily: appFontFamily, fontWeight: "600" },
  statusBadge: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: kineticRadii.full },
  statusText: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "700" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyCard: { alignItems: "center", padding: 36, gap: 8, marginTop: 12 },
  emptyTitle: { fontFamily: displayFontFamily, fontWeight: "700" },
  emptyText: { fontFamily: appFontFamily, textAlign: "center", lineHeight: 22 },
});
