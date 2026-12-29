import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  FlatList,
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

export default function NGODetailScreen({ route, navigation }) {
  const { ngoId, ngoName } = route.params;
  const { colors, scaleFont } = useAccessibility();

  const [activeTab, setActiveTab] = useState("volunteers");
  const [members, setMembers] = useState({ volunteers: [], elders: [] });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await api.get(`/ngo/details/${ngoId}/members`);
      setMembers(res.data || { volunteers: [], elders: [] });
    } catch (err) {
      if (err.response?.status === 403) {
        setErrorMsg("Access Denied: You must join this NGO to view its members.");
      } else {
        console.error("NGO MEMBERS FETCH ERROR:", err.response?.data || err);
        setErrorMsg("Failed to load members. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  }, [ngoId]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const renderMember = ({ item }) => (
    <KineticCard style={styles.memberCard}>
      <View style={[styles.memberAvatar, { backgroundColor: colors.accentContainer }]}>
        {item.profilePhoto ? (
          <Image source={{ uri: item.profilePhoto }} style={styles.memberImage} />
        ) : (
          <Text style={[styles.memberAvatarText, { color: colors.accentForegroundContainer }]}>
            {item.name?.charAt(0)?.toUpperCase() || "M"}
          </Text>
        )}
      </View>
      <View style={styles.memberInfo}>
        <Text style={[styles.memberName, { color: colors.foreground, fontSize: scaleFont(16) }]}>
          {item.name}
        </Text>
        <Text style={[styles.memberEmail, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
          {item.email}
        </Text>
        {item.phone ? (
          <Text style={[styles.memberPhone, { color: colors.accent, fontSize: scaleFont(14) }]}>
            {item.phone}
          </Text>
        ) : null}
      </View>
    </KineticCard>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  const currentList = activeTab === "volunteers" ? members.volunteers : members.elders;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.inner}>
        <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(26) }]}>
          {ngoName}
        </Text>

        {/* Segmented Tabs */}
        <View style={[styles.tabs, { backgroundColor: colors.backgroundContainerLow, borderColor: colors.borderVariant }]}>
          {[
            { key: "volunteers", label: `Volunteers (${members.volunteers.length})` },
            { key: "elders", label: `Elders (${members.elders.length})` },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, active && { backgroundColor: colors.accent }]}
                onPress={() => setActiveTab(tab.key)}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color: active ? "#FFFFFF" : colors.mutedForeground,
                      fontSize: scaleFont(15),
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <FlatList
          data={currentList}
          keyExtractor={(item, idx) => item._id || String(idx)}
          renderItem={renderMember}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <KineticCard variant="filled" style={styles.emptyState}>
              <Ionicons
                name={errorMsg ? "lock-closed-outline" : "people-outline"}
                size={40}
                color={errorMsg ? colors.error : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.emptyText,
                  {
                    color: errorMsg ? colors.error : colors.mutedForeground,
                    fontSize: scaleFont(15),
                  },
                ]}
              >
                {errorMsg || `No ${activeTab} linked to this NGO yet.`}
              </Text>
              {errorMsg && (
                <KineticButton
                  title="Go to Partner NGOs"
                  onPress={() => navigation.navigate("NGOsScreen")}
                  size="small"
                />
              )}
            </KineticCard>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  inner: { flex: 1, maxWidth: 860, width: "100%", alignSelf: "center", paddingTop: 16 },
  heading: { fontFamily: displayFontFamily, fontWeight: "800", paddingHorizontal: 20, marginBottom: 14 },
  tabs: {
    flexDirection: "row",
    marginHorizontal: 20,
    padding: 5,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    gap: 6,
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: kineticRadii.sm,
    alignItems: "center",
  },
  tabText: { fontFamily: appFontFamily, fontWeight: "700" },
  listContainer: { paddingHorizontal: 20, paddingBottom: 28, gap: 12 },
  memberCard: { flexDirection: "row", padding: 16, alignItems: "center", gap: 14 },
  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  memberImage: { width: "100%", height: "100%" },
  memberAvatarText: { fontFamily: displayFontFamily, fontSize: 19, fontWeight: "800" },
  memberInfo: { flex: 1, gap: 2 },
  memberName: { fontFamily: displayFontFamily, fontWeight: "700" },
  memberEmail: { fontFamily: appFontFamily },
  memberPhone: { fontFamily: appFontFamily, fontWeight: "600" },
  emptyState: { padding: 32, alignItems: "center", gap: 12, marginTop: 12 },
  emptyText: { fontFamily: appFontFamily, textAlign: "center", lineHeight: 22 },
});
