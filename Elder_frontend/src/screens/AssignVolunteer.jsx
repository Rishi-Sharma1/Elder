import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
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

export default function AssignVolunteer({ route, navigation }) {
  const requestId = route?.params?.requestId;
  const { colors, scaleFont } = useAccessibility();

  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    const fetchVolunteers = async () => {
      try {
        const res = await api.get("/ngo/volunteers");
        setVolunteers(res.data || []);
      } catch (err) {
        console.error("FETCH VOLUNTEERS ERROR:", err.response?.data || err);
      } finally {
        setLoading(false);
      }
    };

    fetchVolunteers();
  }, []);

  const assign = async (volunteerId) => {
    try {
      setProcessingId(volunteerId);
      await api.post("/ngo/assign", { requestId, volunteerId });
      if (Platform.OS === "web") {
        window.alert("Volunteer assigned successfully!");
      } else {
        Alert.alert("Success", "Volunteer assigned successfully!");
      }
      navigation.goBack();
    } catch (err) {
      console.error("ASSIGN ERROR:", err.response?.data || err);
      if (Platform.OS === "web") window.alert("Failed to assign volunteer");
      else Alert.alert("Error", "Failed to assign volunteer");
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusMeta = (status) => {
    const lower = status?.toLowerCase();
    if (lower === "approved" || lower === "verified") {
      return { bg: colors.successContainer, text: colors.success, label: "Verified" };
    }
    if (lower === "rejected") {
      return { bg: colors.errorContainer, text: colors.error, label: "Rejected" };
    }
    return { bg: colors.secondaryContainer, text: colors.secondaryForegroundContainer, label: lower ? lower.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "Pending" };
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
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(26) }]}>
              Assign a Volunteer
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              Select an available volunteer to handle this senior request.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <KineticCard variant="filled" style={styles.emptyCard}>
            <Ionicons name="people-outline" size={44} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.foreground, fontSize: scaleFont(18) }]}>
              No volunteers available right now.
            </Text>
          </KineticCard>
        }
        renderItem={({ item }) => {
          const badge = getStatusMeta(item.verification?.status);
          return (
            <KineticCard style={styles.card}>
              <View style={styles.topRow}>
                <View style={[styles.avatar, { backgroundColor: colors.infoContainer }]}>
                  <Text style={[styles.avatarText, { color: colors.infoForegroundContainer }]}>
                    {item.name?.charAt(0)?.toUpperCase() || "V"}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: colors.foreground, fontSize: scaleFont(18) }]}>
                    {item.name || "Volunteer"}
                  </Text>
                  <Text style={[styles.email, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                    {item.email}
                  </Text>
                </View>

                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.badgeText, { color: badge.text }]}>
                    {badge.label}
                  </Text>
                </View>
              </View>

              <KineticButton
                title={processingId === item._id ? "Assigning..." : "Assign Volunteer"}
                onPress={() => assign(item._id)}
                disabled={processingId === item._id}
                variant="filled"
                icon={<Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />}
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
  topRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  avatar: { width: 46, height: 46, borderRadius: kineticRadii.full, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: displayFontFamily, fontSize: 19, fontWeight: "700" },
  name: { fontFamily: displayFontFamily, fontWeight: "700", marginBottom: 2 },
  email: { fontFamily: appFontFamily },
  badge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: kineticRadii.full },
  badgeText: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "700" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyCard: { alignItems: "center", padding: 36, gap: 10 },
  emptyText: { fontFamily: displayFontFamily, fontWeight: "700", textAlign: "center" },
});
