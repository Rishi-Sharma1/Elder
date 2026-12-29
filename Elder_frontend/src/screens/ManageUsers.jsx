import { View, Text, FlatList, StyleSheet, ActivityIndicator } from "react-native";
import { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import api from "../api";
import { useAccessibility } from "../context/AccessibilityContext";
import KineticCard from "../components/KineticCard";
import KineticButton from "../components/KineticButton";
import { appFontFamily, displayFontFamily, kineticRadii } from "../theme/kineticTokens";

export default function ManageUsers() {
  const { colors, scaleFont } = useAccessibility();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const approveNgo = async (id) => {
    await api.post(`/admin/approve-ngo/${id}`, {});
    fetchUsers();
  };

  const toggleBlock = async (id) => {
    await api.post(`/admin/toggle-block/${id}`, {});
    fetchUsers();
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
        data={users}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(26) }]}>
            Manage Users
          </Text>
        }
        renderItem={({ item }) => (
          <KineticCard style={styles.card}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.email, { color: colors.foreground, fontSize: scaleFont(16) }]}>
                  {item.email}
                </Text>
                <Text style={[styles.role, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                  Role: {item.role ? item.role.charAt(0).toUpperCase() + item.role.slice(1) : "User"}
                </Text>
              </View>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: item.approved ? colors.successContainer : colors.errorContainer },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    { color: item.approved ? colors.success : colors.error },
                  ]}
                >
                  {item.approved ? "Active" : "Blocked / Pending"}
                </Text>
              </View>
            </View>

            <View style={styles.actions}>
              {item.role === "ngo" && !item.approved && (
                <KineticButton
                  title="Approve NGO"
                  size="small"
                  onPress={() => approveNgo(item._id)}
                  icon={<Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />}
                />
              )}
              <KineticButton
                title={item.approved ? "Block User" : "Unblock User"}
                size="small"
                variant="outlined"
                onPress={() => toggleBlock(item._id)}
                style={item.approved ? { borderColor: colors.error } : undefined}
                textStyle={item.approved ? { color: colors.error } : undefined}
              />
            </View>
          </KineticCard>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { padding: 20, maxWidth: 860, width: "100%", alignSelf: "center" },
  heading: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 16 },
  card: { padding: 18, marginBottom: 12, gap: 14 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  email: { fontFamily: displayFontFamily, fontWeight: "700", marginBottom: 2 },
  role: { fontFamily: appFontFamily },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: kineticRadii.full },
  badgeText: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "700" },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
});
