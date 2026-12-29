import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
} from "../theme/kineticTokens";
import KineticCard from "../components/KineticCard";

export default function RoleSelectScreen({ navigation }) {
  const { colors, scaleFont } = useAccessibility();

  const roles = [
    {
      key: "elder",
      title: "Elder / Senior",
      desc: "Request help, food, medicine delivery, or 24/7 support.",
      icon: "heart",
      accent: colors.accent,
      tint: colors.accentContainer,
    },
    {
      key: "volunteer",
      title: "Volunteer",
      desc: "Help elders nearby and support your community.",
      icon: "people",
      accent: colors.secondary,
      tint: colors.secondaryContainer,
    },
    {
      key: "ngo",
      title: "NGO / Organization",
      desc: "Manage requests, coordinate volunteers, and host events.",
      icon: "business",
      accent: colors.info,
      tint: colors.infoContainer,
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: colors.foreground, fontSize: scaleFont(28) }]}>
          Choose your role
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
          Select how you would like to use ElderConnect.
        </Text>

        {roles.map((role) => (
          <KineticCard
            key={role.key}
            style={[styles.card, { borderLeftColor: role.accent, borderLeftWidth: 5 }]}
            onPress={() => navigation.navigate("Signup", { role: role.key })}
          >
            <View style={[styles.iconCircle, { backgroundColor: role.tint }]}>
              <Ionicons name={role.icon} size={28} color={role.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: colors.foreground, fontSize: scaleFont(19) }]}>
                {role.title}
              </Text>
              <Text style={[styles.cardText, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                {role.desc}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={colors.mutedForeground} />
          </KineticCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
  },
  title: {
    fontFamily: displayFontFamily,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: appFontFamily,
    textAlign: "center",
    marginBottom: 28,
    lineHeight: 23,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 16,
    padding: 20,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: kineticRadii.full,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    marginBottom: 4,
  },
  cardText: {
    fontFamily: appFontFamily,
    lineHeight: 22,
  },
});
