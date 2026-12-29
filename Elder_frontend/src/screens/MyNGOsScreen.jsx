import { useContext, useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import api from "../api";
import useResponsive from "../hooks/useResponsive";
import KineticCard from "../components/KineticCard";
import KineticButton from "../components/KineticButton";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
} from "../theme/kineticTokens";

export default function MyNGOsScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const { colors, scaleFont } = useAccessibility();
  const responsive = useResponsive();
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = user.role === "elder" ? "/elder/my-ngos" : "/volunteer/my-ngos";
      const res = await api.get(endpoint);
      setNgos(res.data || []);
    } catch (err) {
      console.error("MY NGOS FETCH ERROR:", err.response?.data || err);
    } finally {
      setLoading(false);
    }
  }, [user.role]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.layout}>
        <ScrollView contentContainerStyle={[styles.content, { padding: responsive.contentPadding }]}>
          <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(28) }]}>
            My NGOs
          </Text>
          <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
            Organizations you are currently connected with.
          </Text>

          <View style={styles.list}>
            {ngos.length > 0 ? (
              ngos.map((ngo) => (
                <KineticCard
                  key={ngo._id}
                  style={styles.card}
                  onPress={() =>
                    navigation.navigate("NGODetailScreen", {
                      ngoId: ngo._id,
                      ngoName: ngo.name,
                    })
                  }
                >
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
                    <Text style={[styles.name, { color: colors.foreground, fontSize: scaleFont(18) }]}>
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

                  <View style={styles.viewMoreWrap}>
                    <Text style={[styles.viewMore, { color: colors.accent, fontSize: scaleFont(14) }]}>
                      Members
                    </Text>
                    <Ionicons name="chevron-forward" size={18} color={colors.accent} />
                  </View>
                </KineticCard>
              ))
            ) : (
              <KineticCard variant="filled" style={styles.emptyState}>
                <View style={[styles.emptyIconWrap, { backgroundColor: colors.accentContainer }]}>
                  <Ionicons name="people-outline" size={38} color={colors.accent} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.foreground, fontSize: scaleFont(19) }]}>
                  You haven't joined any NGOs yet
                </Text>
                <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                  Browse approved local organizations to connect with volunteers and community programs.
                </Text>
                <KineticButton
                  title="Browse Partner NGOs"
                  onPress={() => navigation.navigate("NGOsScreen")}
                  style={{ marginTop: 8 }}
                />
              </KineticCard>
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  layout: { flex: 1 },
  content: { maxWidth: 1020, width: "100%", alignSelf: "center", paddingBottom: 40 },
  heading: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 4 },
  subheading: { fontFamily: appFontFamily, marginBottom: 22 },
  list: { gap: 14 },
  card: { flexDirection: "row", padding: 18, alignItems: "center", gap: 14 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: kineticRadii.full,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  avatarText: { fontFamily: displayFontFamily, fontSize: 22, fontWeight: "800" },
  info: { flex: 1, gap: 4 },
  name: { fontFamily: displayFontFamily, fontWeight: "700" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  address: { fontFamily: appFontFamily, flex: 1 },
  phone: { fontFamily: appFontFamily, fontWeight: "600" },
  viewMoreWrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  viewMore: { fontFamily: appFontFamily, fontWeight: "700" },
  emptyState: { alignItems: "center", padding: 36, gap: 10, marginTop: 12 },
  emptyIconWrap: { width: 68, height: 68, borderRadius: 34, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  emptyTitle: { fontFamily: displayFontFamily, fontWeight: "700", textAlign: "center" },
  emptyText: { fontFamily: appFontFamily, textAlign: "center", lineHeight: 22, maxWidth: 420 },
});
