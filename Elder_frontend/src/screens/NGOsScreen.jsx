import { useContext, useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import api from "../api";
import KineticCard from "../components/KineticCard";
import KineticButton from "../components/KineticButton";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
} from "../theme/kineticTokens";

export default function NGOsScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const { colors, scaleFont } = useAccessibility();

  const [ngos, setNgos] = useState([]);
  const [myProfile, setMyProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      const endpoint = user.role === "elder" ? "/elder/ngos" : "/volunteer/ngos";
      const [ngosRes, profileRes] = await Promise.all([
        api.get(endpoint),
        api.get("/auth/me"),
      ]);
      setNgos(ngosRes.data || []);
      setMyProfile(profileRes.data);
    } catch (err) {
      console.error("NGO FETCH ERROR:", err.response?.data || err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user.role]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleJoinNGO = async (ngoId) => {
    try {
      const endpoint =
        user.role === "elder"
          ? `/elder/join-ngo/${ngoId}`
          : `/volunteer/join-ngo/${ngoId}`;
      await api.post(endpoint);
      if (Platform.OS === "web") {
        window.alert("Successfully joined the NGO!");
      } else {
        Alert.alert("Success", "Successfully joined the NGO!");
      }
      fetchData(true);
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to join NGO";
      if (Platform.OS === "web") window.alert(msg);
      else Alert.alert("Error", msg);
    }
  };

  const isJoined = (ngoId) => {
    if (!myProfile) return false;
    if (user.role === "elder") return myProfile.joinedNGO === ngoId;
    if (user.role === "volunteer") return myProfile.joinedNGOs?.includes(ngoId);
    return false;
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
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchData(true);
            }}
            tintColor={colors.accent}
          />
        }
      >
        <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(28) }]}>
          Partner NGOs
        </Text>
        <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
          Explore and join approved organizations in your area.
        </Text>

        <View style={styles.list}>
          {ngos.length > 0 ? (
            ngos.map((ngo) => {
              const joined = isJoined(ngo._id);
              const disabled =
                joined || (user.role === "elder" && myProfile?.joinedNGO && !joined);

              return (
                <KineticCard key={ngo._id} style={styles.card}>
                  <View style={[styles.avatar, { backgroundColor: colors.infoContainer }]}>
                    {ngo.profilePhoto ? (
                      <Image source={{ uri: ngo.profilePhoto }} style={styles.image} />
                    ) : (
                      <Text style={[styles.avatarText, { color: colors.infoForegroundContainer }]}>
                        {ngo.name?.charAt(0)?.toUpperCase() || "N"}
                      </Text>
                    )}
                  </View>

                  <View style={styles.info}>
                    <Text style={[styles.name, { color: colors.foreground, fontSize: scaleFont(17) }]}>
                      {ngo.name}
                    </Text>
                    <View style={styles.metaRow}>
                      <Ionicons name="location-outline" size={14} color={colors.mutedForeground} />
                      <Text style={[styles.address, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                        {ngo.address || "Address not provided"}
                      </Text>
                    </View>
                    {ngo.phone ? (
                      <View style={styles.metaRow}>
                        <Ionicons name="call-outline" size={14} color={colors.accent} />
                        <Text style={[styles.phone, { color: colors.accent, fontSize: scaleFont(14) }]}>
                          {ngo.phone}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <KineticButton
                    title={joined ? "Joined" : "Join"}
                    variant={joined ? "tonal" : "filled"}
                    size="small"
                    disabled={disabled}
                    onPress={() => handleJoinNGO(ngo._id)}
                  />
                </KineticCard>
              );
            })
          ) : (
            <KineticCard variant="filled" style={styles.emptyCard}>
              <Ionicons name="business-outline" size={44} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
                No partner NGOs found in your area yet.
              </Text>
            </KineticCard>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  content: { padding: 20, maxWidth: 920, width: "100%", alignSelf: "center" },
  heading: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 4 },
  subheading: { fontFamily: appFontFamily, marginBottom: 20, lineHeight: 23 },
  list: { gap: 14 },
  card: { flexDirection: "row", padding: 18, alignItems: "center", gap: 14 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: kineticRadii.full,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  avatarText: { fontFamily: displayFontFamily, fontSize: 20, fontWeight: "800" },
  info: { flex: 1, gap: 4 },
  name: { fontFamily: displayFontFamily, fontWeight: "700" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  address: { fontFamily: appFontFamily, flex: 1 },
  phone: { fontFamily: appFontFamily, fontWeight: "600" },
  emptyCard: { alignItems: "center", padding: 36, gap: 10 },
  emptyText: { fontFamily: appFontFamily, textAlign: "center" },
});
