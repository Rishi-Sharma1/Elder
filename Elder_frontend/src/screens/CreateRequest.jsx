import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Platform,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import api from "../api";
import { useAccessibility } from "../context/AccessibilityContext";
import KineticCard from "../components/KineticCard";
import KineticInput from "../components/KineticInput";
import KineticButton from "../components/KineticButton";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
} from "../theme/kineticTokens";

const REQUEST_TYPES = [
  {
    key: "medicine",
    label: "Medicine",
    desc: "Prescriptions or pharmacy pickup",
    icon: "medkit",
    colorKey: "accent",
    tintKey: "accentContainer",
  },
  {
    key: "food",
    label: "Food & Groceries",
    desc: "Meals or daily essentials",
    icon: "basket",
    colorKey: "secondary",
    tintKey: "secondaryContainer",
  },
  {
    key: "emergency",
    label: "Emergency",
    desc: "Urgent assistance needed now",
    icon: "alert-circle",
    colorKey: "error",
    tintKey: "errorContainer",
  },
];

export default function CreateRequest({ navigation, route }) {
  const initialType = route?.params?.type || "";
  const [type, setType] = useState(initialType);
  const [description, setDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const { colors, scaleFont, highContrast } = useAccessibility();

  const submit = async () => {
    setErrorMsg("");
    if (!type || !description.trim()) {
      const msg = "Please choose a request type and describe what you need.";
      setErrorMsg(msg);
      if (Platform.OS !== "web") Alert.alert("Missing details", msg);
      return;
    }

    try {
      setLoading(true);
      await api.post("/elder/request", {
        type: type.toLowerCase(),
        description: description.trim(),
      });

      if (Platform.OS === "web") {
        window.alert("Request submitted successfully!");
      } else {
        Alert.alert("Success", "Request submitted successfully!");
      }
      navigation.goBack();
    } catch (err) {
      console.log("CREATE REQUEST ERROR:", err);
      const msg = "Failed to submit request. Please try again.";
      setErrorMsg(msg);
      if (Platform.OS !== "web") Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  const isEmergency = type === "emergency";

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerBlock}>
          <Text style={[styles.header, { color: colors.foreground, fontSize: scaleFont(28) }]}>
            Create Help Request
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
            Tell a trusted volunteer or nearby NGO how they can assist you today.
          </Text>
        </View>

        <KineticCard style={styles.card}>
          <Text style={[styles.sectionLabel, { color: colors.foreground, fontSize: scaleFont(16) }]}>
            1. What kind of help do you need?
          </Text>

          <View style={styles.typeList}>
            {REQUEST_TYPES.map((item) => {
              const selected = type === item.key;
              const accent = colors[item.colorKey];
              const tint = colors[item.tintKey];
              return (
                <Pressable
                  key={item.key}
                  onPress={() => {
                    setType(item.key);
                    if (errorMsg) setErrorMsg("");
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.typeCard,
                    {
                      backgroundColor: selected ? tint : colors.background,
                      borderColor: selected ? accent : colors.border,
                      borderWidth: selected || highContrast ? 2 : 1.5,
                    },
                    Platform.OS === "web" ? { cursor: "pointer" } : null,
                  ]}
                >
                  <View style={[styles.typeIconWrap, { backgroundColor: selected ? colors.surface : tint }]}>
                    <Ionicons name={item.icon} size={22} color={accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.typeTitle, { color: colors.foreground, fontSize: scaleFont(16) }]}>
                      {item.label}
                    </Text>
                    <Text style={[styles.typeDesc, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                      {item.desc}
                    </Text>
                  </View>
                  <Ionicons
                    name={selected ? "checkmark-circle" : "ellipse-outline"}
                    size={24}
                    color={selected ? accent : colors.border}
                  />
                </Pressable>
              );
            })}
          </View>

          {isEmergency && (
            <View
              style={[
                styles.emergencyNotice,
                {
                  backgroundColor: colors.errorContainer,
                  borderColor: colors.error,
                },
              ]}
            >
              <Ionicons name="warning" size={20} color={colors.error} />
              <Text style={[styles.emergencyText, { color: colors.error, fontSize: scaleFont(14) }]}>
                For life-threatening medical emergencies, please also call your local emergency number immediately.
              </Text>
            </View>
          )}

          <Text style={[styles.sectionLabel, { color: colors.foreground, fontSize: scaleFont(16), marginTop: 8 }]}>
            2. Describe your need
          </Text>

          <KineticInput
            placeholder="Example: Please pick up my blood pressure tablets from Apollo Pharmacy before 6 PM."
            value={description}
            onChangeText={(v) => {
              setDescription(v);
              if (errorMsg) setErrorMsg("");
            }}
            multiline
            numberOfLines={4}
            autoCapitalize="sentences"
            style={{ marginBottom: 12 }}
          />

          {errorMsg ? (
            <View
              style={[
                styles.errorBanner,
                { backgroundColor: colors.errorContainer, borderColor: colors.error },
              ]}
            >
              <Ionicons name="alert-circle" size={18} color={colors.error} />
              <Text style={[styles.errorBannerText, { color: colors.error, fontSize: scaleFont(14) }]}>
                {errorMsg}
              </Text>
            </View>
          ) : null}

          {loading ? (
            <View
              style={[
                styles.loadingBtn,
                { backgroundColor: isEmergency ? colors.error : colors.accent },
              ]}
            >
              <ActivityIndicator color="#FFFFFF" />
              <Text style={styles.loadingBtnText}>Submitting request...</Text>
            </View>
          ) : (
            <KineticButton
              title={isEmergency ? "Submit Emergency Request" : "Submit Request"}
              onPress={submit}
              variant="filled"
              size="large"
              style={isEmergency ? { backgroundColor: colors.error } : undefined}
              icon={
                <Ionicons
                  name={isEmergency ? "alert-circle" : "send"}
                  size={18}
                  color="#FFFFFF"
                />
              }
            />
          )}
        </KineticCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: 20,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    flexGrow: 1,
  },
  headerBlock: { marginBottom: 20 },
  header: {
    fontFamily: displayFontFamily,
    fontWeight: "800",
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: appFontFamily,
    lineHeight: 23,
  },
  card: { padding: 24 },
  sectionLabel: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    marginBottom: 12,
  },
  typeList: { gap: 10, marginBottom: 18 },
  typeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: kineticRadii.md,
  },
  typeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: kineticRadii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  typeTitle: { fontFamily: displayFontFamily, fontWeight: "700", marginBottom: 2 },
  typeDesc: { fontFamily: appFontFamily, lineHeight: 19 },
  emergencyNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    marginBottom: 14,
  },
  emergencyText: { fontFamily: appFontFamily, flex: 1, fontWeight: "600", lineHeight: 20 },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    marginBottom: 14,
  },
  errorBannerText: { fontFamily: appFontFamily, flex: 1, fontWeight: "600" },
  loadingBtn: {
    minHeight: 54,
    borderRadius: kineticRadii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingBtnText: {
    fontFamily: appFontFamily,
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
