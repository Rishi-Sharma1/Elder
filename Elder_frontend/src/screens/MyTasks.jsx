import { useState, useCallback } from "react";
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
import { useFocusEffect } from "@react-navigation/native";
import { useAccessibility } from "../context/AccessibilityContext";
import KineticCard from "../components/KineticCard";
import KineticButton from "../components/KineticButton";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
} from "../theme/kineticTokens";

export default function MyTasks() {
  const { colors, scaleFont } = useAccessibility();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const fetchTasks = useCallback(async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      const [tasksRes, historyRes] = await Promise.all([
        api.get("/volunteer/tasks"),
        api.get("/delivery/history"),
      ]);

      const regularTasks = (tasksRes.data || []).map((t) => ({
        ...t,
        displayType: t.type,
      }));
      const deliveryTasks = (historyRes.data || []).map((d) => ({
        _id: d._id,
        displayType: d.category === "medicine" ? "Medicine Delivery" : "Grocery Delivery",
        description: `Deliver to ${d.deliveryAddress}`,
        elder: d.elder,
        status: d.status,
        updatedAt: d.updatedAt,
      }));

      const mergedTasks = [...regularTasks, ...deliveryTasks].sort(
        (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
      );

      setTasks(mergedTasks);
    } catch (err) {
      console.error("FETCH TASKS ERROR:", err.response?.data || err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTasks();
    }, [fetchTasks])
  );

  const completeTask = async (id) => {
    try {
      setProcessingId(id);
      await api.post(`/volunteer/complete/${id}`, {});
      if (Platform.OS === "web") {
        window.alert("Task marked as completed!");
      } else {
        Alert.alert("Success", "Task marked as completed");
      }
      setTasks((prev) =>
        prev.map((t) => (t._id === id ? { ...t, status: "completed" } : t))
      );
    } catch (err) {
      if (Platform.OS === "web") window.alert("Failed to mark task complete");
      else Alert.alert("Error", "Failed to mark task complete");
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusMeta = (status) => {
    const lower = status?.toLowerCase();
    if (lower === "completed" || lower === "delivered") {
      return { bg: colors.successContainer, text: colors.success };
    }
    if (["assigned", "accepted", "picked_up", "out_for_delivery"].includes(lower)) {
      return { bg: colors.infoContainer, text: colors.info };
    }
    if (lower === "cancelled") {
      return { bg: colors.errorContainer, text: colors.error };
    }
    return { bg: colors.secondaryContainer, text: colors.secondaryForegroundContainer };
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
        data={tasks}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchTasks(true);
            }}
            tintColor={colors.accent}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(26) }]}>
              My Tasks & Deliveries
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              Keep track of your active and completed volunteer tasks.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <KineticCard variant="filled" style={styles.emptyCard}>
            <Ionicons name="checkbox-outline" size={44} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
              No tasks assigned yet
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              Visit Find Work to accept requests from elders in your community.
            </Text>
          </KineticCard>
        }
        renderItem={({ item }) => {
          const statusStyle = getStatusMeta(item.status);
          const isDone = ["completed", "delivered", "cancelled"].includes(
            item.status?.toLowerCase()
          );
          const label = (item.displayType || item.type || "Task")
            .replace(/_/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());

          return (
            <KineticCard style={styles.card}>
              <View style={styles.topRow}>
                <Text style={[styles.type, { color: colors.foreground, fontSize: scaleFont(18) }]}>
                  {label}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                  <Text style={[styles.statusText, { color: statusStyle.text }]}>
                    {item.status
                      ?.replace(/_/g, " ")
                      .replace(/\b\w/g, (c) => c.toUpperCase())}
                  </Text>
                </View>
              </View>

              <Text style={[styles.description, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                {item.description}
              </Text>

              <View style={[styles.metaBox, { backgroundColor: colors.backgroundContainerLow }]}>
                <View style={styles.metaRow}>
                  <Ionicons name="person-outline" size={16} color={colors.mutedForeground} />
                  <Text style={[styles.info, { color: colors.foreground, fontSize: scaleFont(14) }]}>
                    {item.elder?.name || "N/A"}
                  </Text>
                </View>
                <View style={styles.metaRow}>
                  <Ionicons name="mail-outline" size={16} color={colors.mutedForeground} />
                  <Text style={[styles.info, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                    {item.elder?.email || "N/A"}
                  </Text>
                </View>
              </View>

              {!isDone && (
                <KineticButton
                  title={processingId === item._id ? "Completing..." : "Mark as Completed"}
                  onPress={() => completeTask(item._id)}
                  disabled={processingId === item._id}
                  variant="filled"
                  icon={<Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />}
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
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" },
  type: { fontFamily: displayFontFamily, fontWeight: "700", flex: 1 },
  description: { fontFamily: appFontFamily, lineHeight: 23, marginBottom: 12 },
  metaBox: { padding: 12, borderRadius: kineticRadii.md, gap: 6, marginBottom: 14 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  info: { fontFamily: appFontFamily },
  statusBadge: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: kineticRadii.full },
  statusText: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "700" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyCard: { alignItems: "center", padding: 36, gap: 8, marginTop: 12 },
  emptyTitle: { fontFamily: displayFontFamily, fontWeight: "700" },
  emptyText: { fontFamily: appFontFamily, textAlign: "center", lineHeight: 22 },
});
