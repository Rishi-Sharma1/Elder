import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import api from "../api";
import { useAccessibility } from "../context/AccessibilityContext";
import useResponsive from "../hooks/useResponsive";
import KineticCard from "../components/KineticCard";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
} from "../theme/kineticTokens";

export default function NGOStats() {
  const { colors, scaleFont } = useAccessibility();
  const { isMobile } = useResponsive();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/ngo/stats");
        setStats(res.data);
      } catch (err) {
        console.log("NGO STATS ERROR:", err.response?.data || err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  const cards = [
    {
      label: "Registered Elders",
      value: stats?.elders || 0,
      icon: "heart",
      color: colors.accent,
      tint: colors.accentContainer,
    },
    {
      label: "Active Volunteers",
      value: stats?.volunteers || 0,
      icon: "people",
      color: colors.info,
      tint: colors.infoContainer,
    },
    {
      label: "Total Requests",
      value: stats?.requests || 0,
      icon: "list",
      color: colors.secondary,
      tint: colors.secondaryContainer,
    },
    {
      label: "Completed Tasks",
      value: stats?.completedTasks || 0,
      icon: "checkmark-circle",
      color: colors.success,
      tint: colors.successContainer,
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: colors.foreground, fontSize: scaleFont(28) }]}>
          NGO Statistics
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
          Live summary of elders served, active volunteers, and requests.
        </Text>

        <View style={styles.grid}>
          {cards.map((c) => (
            <View key={c.label} style={{ width: isMobile ? "100%" : "48%" }}>
              <KineticCard style={[styles.statCard, { borderTopColor: c.color, borderTopWidth: 4 }]}>
                <View style={[styles.iconCircle, { backgroundColor: c.tint }]}>
                  <Ionicons name={c.icon} size={24} color={c.color} />
                </View>
                <Text style={[styles.statNumber, { color: colors.foreground, fontSize: scaleFont(36) }]}>
                  {c.value.toLocaleString()}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
                  {c.label}
                </Text>
              </KineticCard>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, maxWidth: 920, width: "100%", alignSelf: "center" },
  title: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 6 },
  subtitle: { fontFamily: appFontFamily, marginBottom: 24, lineHeight: 23 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 16 },
  statCard: { padding: 26, alignItems: "center", gap: 8 },
  iconCircle: { width: 52, height: 52, borderRadius: kineticRadii.full, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  statNumber: { fontFamily: displayFontFamily, fontWeight: "800" },
  statLabel: { fontFamily: appFontFamily, fontWeight: "600", textAlign: "center" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
