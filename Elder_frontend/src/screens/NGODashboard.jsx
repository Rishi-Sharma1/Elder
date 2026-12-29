import { useContext, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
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

export default function NGODashboard({ navigation }) {
  const { user } = useContext(AuthContext);
  const { colors, scaleFont } = useAccessibility();

  const [volunteerCount, setVolunteerCount] = useState(0);
  const [openRequests, setOpenRequests] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const responsive = useResponsive();

  useFocusEffect(
    useCallback(() => {
      const fetchDashboard = async () => {
        try {
          const [statsRes, completedRes] = await Promise.all([
            api.get("/ngo/stats"),
            api.get("/ngo/completed"),
          ]);

          setVolunteerCount(statsRes.data.volunteers || 0);
          setOpenRequests(statsRes.data.openRequests || 0);
          setCompletedCount(statsRes.data.completedTasks || 0);
          setRecent(completedRes.data || []);
        } catch (err) {
          console.log("NGO DASHBOARD ERROR:", err.response?.data || err);
        } finally {
          setLoading(false);
        }
      };

      fetchDashboard();
    }, [])
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  const metrics = [
    {
      title: "Active Volunteers",
      value: volunteerCount,
      icon: "people",
      color: colors.info,
      tint: colors.infoContainer,
      onPress: () => navigation.navigate("NGOVolunteers"),
    },
    {
      title: "Open Requests",
      value: openRequests,
      icon: "list",
      color: colors.secondary,
      tint: colors.secondaryContainer,
      onPress: () => navigation.navigate("NGORequests"),
    },
    {
      title: "Completed Tasks",
      value: completedCount,
      icon: "checkmark-circle",
      color: colors.success,
      tint: colors.successContainer,
      onPress: () => navigation.navigate("NGOStats"),
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.layout}>
        <ScrollView
          style={styles.content}
          contentContainerStyle={[styles.contentContainer, { padding: responsive.contentPadding }]}
        >
          <View style={styles.headerBlock}>
            <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(28) }]}>
              {user?.name ? `${user.name} Dashboard` : "NGO Dashboard"}
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
              Overview of volunteer coordination, requests, and completed care tasks.
            </Text>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
            Key Metrics
          </Text>

          <View style={styles.metricsRow}>
            {metrics.map((m) => (
              <View
                key={m.title}
                style={{ width: responsive.isMobile ? "100%" : "31.5%", flexGrow: 1, minWidth: 180 }}
              >
                <KineticCard
                  style={[styles.metricCard, { borderTopColor: m.color, borderTopWidth: 4 }]}
                  onPress={m.onPress}
                >
                  <View style={styles.metricTop}>
                    <Text style={[styles.metricTitle, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                      {m.title}
                    </Text>
                    <View style={[styles.metricIconWrap, { backgroundColor: m.tint }]}>
                      <Ionicons name={m.icon} size={18} color={m.color} />
                    </View>
                  </View>
                  <Text style={[styles.metricValue, { color: colors.foreground, fontSize: scaleFont(32) }]}>
                    {m.value}
                  </Text>
                </KineticCard>
              </View>
            ))}
          </View>

          <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
            Recent Completed Activities
          </Text>

          <KineticCard style={styles.tableCard}>
            <View style={[styles.tableHeader, { backgroundColor: colors.backgroundContainerLow, borderBottomColor: colors.borderVariant }]}>
              {["Elder", "Type", "Volunteer", "Status"].map((h) => (
                <Text key={h} style={[styles.tableHeaderText, { color: colors.mutedForeground, fontSize: scaleFont(13) }]}>
                  {h}
                </Text>
              ))}
            </View>

            {recent.length > 0 ? (
              recent.map((r, i) => (
                <View
                  key={r._id || i}
                  style={[
                    styles.tableRow,
                    {
                      borderTopColor: colors.borderVariant,
                      backgroundColor: i % 2 === 1 ? colors.background : colors.surface,
                    },
                  ]}
                >
                  <Text style={[styles.cellText, { color: colors.foreground, fontWeight: "600", fontSize: scaleFont(14) }]}>
                    {r.elder?.name || "N/A"}
                  </Text>
                  <Text style={[styles.cellText, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                    {r.type ? r.type.charAt(0).toUpperCase() + r.type.slice(1) : "N/A"}
                  </Text>
                  <Text style={[styles.cellText, { color: colors.foreground, fontSize: scaleFont(14) }]}>
                    {r.volunteer?.name || "N/A"}
                  </Text>
                  <View style={styles.statusCell}>
                    <View style={[styles.statusBadge, { backgroundColor: colors.successContainer }]}>
                      <Text style={[styles.statusText, { color: colors.success }]}>Completed</Text>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyRow}>
                <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                  No completed tasks recorded yet.
                </Text>
              </View>
            )}
          </KineticCard>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  layout: { flex: 1 },
  content: { flex: 1 },
  contentContainer: { maxWidth: 1120, width: "100%", alignSelf: "center" },
  headerBlock: { marginBottom: 24 },
  heading: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 6 },
  subheading: { fontFamily: appFontFamily },
  sectionTitle: { fontFamily: displayFontFamily, fontWeight: "700", marginBottom: 14, marginTop: 8 },
  metricsRow: { flexDirection: "row", flexWrap: "wrap", gap: 14, marginBottom: 28 },
  metricCard: { padding: 20 },
  metricTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  metricIconWrap: { width: 34, height: 34, borderRadius: kineticRadii.full, alignItems: "center", justifyContent: "center" },
  metricTitle: { fontFamily: appFontFamily, fontWeight: "600" },
  metricValue: { fontFamily: displayFontFamily, fontWeight: "800" },
  tableCard: { padding: 0, overflow: "hidden" },
  tableHeader: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  tableHeaderText: { flex: 1, fontFamily: appFontFamily, fontWeight: "700" },
  tableRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: 1 },
  cellText: { flex: 1, fontFamily: appFontFamily, paddingRight: 8 },
  statusCell: { flex: 1, alignItems: "flex-start" },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: kineticRadii.full },
  statusText: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "700" },
  emptyRow: { padding: 28, alignItems: "center" },
  emptyText: { fontFamily: appFontFamily },
});
