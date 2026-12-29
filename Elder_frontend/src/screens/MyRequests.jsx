import React, { useEffect, useState, useCallback } from "react";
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

export default function MyRequests({ navigation }) {
  const { colors, scaleFont } = useAccessibility();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRequests = useCallback(async () => {
    try {
      const res = await api.get("/elder/requests");
      setRequests(res.data || []);
    } catch (error) {
      console.log("FETCH REQUEST ERROR:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const getStatusMeta = (status) => {
    const lower = status?.toLowerCase();
    if (lower === "completed" || lower === "approved") {
      return { bg: colors.successContainer, text: colors.success, label: lower === "completed" ? "Completed" : "Approved" };
    }
    if (lower === "assigned" || lower === "accepted") {
      return { bg: colors.infoContainer, text: colors.info, label: lower === "assigned" ? "Assigned" : "Accepted" };
    }
    if (lower === "rejected" || lower === "cancelled") {
      return { bg: colors.errorContainer, text: colors.error, label: lower === "rejected" ? "Rejected" : "Cancelled" };
    }
    return { bg: colors.secondaryContainer, text: colors.secondaryForegroundContainer, label: "Pending" };
  };

  const renderItem = ({ item }) => {
    const typeKey = item.type?.toLowerCase();
    const meta = TYPE_META[typeKey] || {
      icon: "help-buoy",
      label: item.type ? item.type.charAt(0).toUpperCase() + item.type.slice(1) : "Request",
      tintKey: "accentContainer",
      colorKey: "accent",
    };
    const status = getStatusMeta(item.status);

    return (
      <KineticCard style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.typeRow}>
            <View style={[styles.typeIconWrap, { backgroundColor: colors[meta.tintKey] }]}>
              <Ionicons name={meta.icon} size={20} color={colors[meta.colorKey]} />
            </View>
            <Text style={[styles.type, { color: colors.foreground, fontSize: scaleFont(18) }]}>
              {meta.label}
            </Text>
          </View>

          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.text, fontSize: scaleFont(13) }]}>
              {status.label}
            </Text>
          </View>
        </View>

        <Text style={[styles.description, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
          {item.description}
        </Text>

        {item.createdAt ? (
          <View style={styles.footerRow}>
            <Ionicons name="calendar-outline" size={14} color={colors.mutedForeground} />
            <Text style={[styles.dateText, { color: colors.mutedForeground, fontSize: scaleFont(13) }]}>
              Submitted {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
        ) : null}
      </KineticCard>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={[styles.emptySub, { color: colors.mutedForeground, marginTop: 12 }]}>
          Loading your requests...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={requests}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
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
              My Help Requests
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              Track the status of requests you have shared with volunteers and NGOs.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <KineticCard variant="filled" style={styles.emptyCard}>
            <Ionicons name="document-text-outline" size={44} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
              No requests submitted yet
            </Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              Whenever you need medicine, food, or daily assistance, your requests will appear here.
            </Text>
            <KineticButton
              title="Create a Request"
              onPress={() => navigation.navigate("CreateRequest")}
              style={{ marginTop: 16 }}
              icon={<Ionicons name="add" size={20} color="#FFFFFF" />}
            />
          </KineticCard>
        }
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
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" },
  typeRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  typeIconWrap: { width: 40, height: 40, borderRadius: kineticRadii.md, alignItems: "center", justifyContent: "center" },
  type: { fontFamily: displayFontFamily, fontWeight: "700" },
  description: { fontFamily: appFontFamily, lineHeight: 24, marginBottom: 12 },
  footerRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  dateText: { fontFamily: appFontFamily },
  statusBadge: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: kineticRadii.full },
  statusText: { fontFamily: appFontFamily, fontWeight: "700" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  emptyCard: { alignItems: "center", padding: 32, gap: 8, marginTop: 12 },
  emptyTitle: { fontFamily: displayFontFamily, fontWeight: "700", textAlign: "center" },
  emptySub: { fontFamily: appFontFamily, textAlign: "center", lineHeight: 22 },
});
