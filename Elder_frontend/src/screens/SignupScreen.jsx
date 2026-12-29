import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
  kineticShadows,
} from "../theme/kineticTokens";
import KineticCard from "../components/KineticCard";
import KineticButton from "../components/KineticButton";
import KineticInput from "../components/KineticInput";
import RoleSelectModal from "../components/RoleSelectModal";

export default function SignupScreen({ route, navigation }) {
  const role = route?.params?.role || "elder";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRoleModalVisible, setRoleModalVisible] = useState(false);

  const { register } = useContext(AuthContext);
  const { colors, scaleFont } = useAccessibility();

  const roleMeta = {
    elder: {
      badge: "Elder / Senior Account",
      title: "Create your account",
      subtitle: "Get help with medicine, groceries, and daily support.",
      nameLabel: "Full name",
      namePlaceholder: "Enter your full name",
      icon: "heart",
      accent: colors.accent,
      tint: colors.accentContainer,
      badgeText: colors.accentForegroundContainer,
      note: "After signing up, you can add your emergency contact and preferred local NGO from your profile.",
    },
    volunteer: {
      badge: "Volunteer Account",
      title: "Become a volunteer",
      subtitle: "Help older neighbors with errands, deliveries, and friendly visits.",
      nameLabel: "Full name",
      namePlaceholder: "Enter your full name",
      icon: "people",
      accent: colors.secondary,
      tint: colors.secondaryContainer,
      badgeText: colors.secondaryForegroundContainer,
      note: "To keep seniors safe, volunteers complete ID verification inside My Profile before accepting sensitive requests.",
    },
    ngo: {
      badge: "NGO Organization",
      title: "Register your organization",
      subtitle: "Coordinate requests, manage volunteers, and host community events.",
      nameLabel: "Organization name",
      namePlaceholder: "Enter your NGO name",
      icon: "business",
      accent: colors.info,
      tint: colors.infoContainer,
      badgeText: colors.infoForegroundContainer,
      note: "New NGO accounts are reviewed by an administrator for approval before appearing to seniors and volunteers.",
    },
  }[role] || {
    badge: "Elder / Senior Account",
    title: "Create your account",
    subtitle: "Join ElderConnect today.",
    nameLabel: "Full name",
    namePlaceholder: "Enter your full name",
    icon: "heart",
    accent: colors.accent,
    tint: colors.accentContainer,
    badgeText: colors.accentForegroundContainer,
    note: "",
  };

  const passwordsMismatch =
    password.length > 0 && confirmPassword.length > 0 && password !== confirmPassword;

  const signup = async () => {
    setErrorMsg("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Please choose a password with at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match. Please re-enter them carefully.");
      return;
    }

    if (!agreed) {
      setErrorMsg("Please confirm that you accept the Terms of Service and Privacy Policy.");
      return;
    }

    try {
      setLoading(true);
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });

      if (Platform.OS === "web") {
        window.location.reload();
      } else {
        Alert.alert(
          "Registration Successful",
          "Your account has been created successfully."
        );
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Something went wrong. Please try again.";
      setErrorMsg(msg);
      if (Platform.OS !== "web") {
        Alert.alert("Signup Failed", msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <KineticCard style={[styles.card, kineticShadows.md]}>
            {/* Role Badge + Change role */}
            <View style={styles.roleTopRow}>
              <View style={[styles.roleBadge, { backgroundColor: roleMeta.tint }]}>
                <Ionicons name={roleMeta.icon} size={16} color={roleMeta.accent} />
                <Text
                  style={[
                    styles.roleBadgeText,
                    { color: roleMeta.badgeText, fontSize: scaleFont(13) },
                  ]}
                >
                  {roleMeta.badge}
                </Text>
              </View>

              <Pressable
                onPress={() => setRoleModalVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="Change account role"
              >
                <Text
                  style={[
                    styles.changeRoleText,
                    { color: colors.accent, fontSize: scaleFont(14) },
                  ]}
                >
                  Change role
                </Text>
              </Pressable>
            </View>

            <Text style={[styles.title, { color: colors.foreground, fontSize: scaleFont(26) }]}>
              {roleMeta.title}
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              {roleMeta.subtitle}
            </Text>

            {roleMeta.note ? (
              <View
                style={[
                  styles.infoBox,
                  {
                    backgroundColor: roleMeta.tint,
                    borderColor: roleMeta.accent,
                  },
                ]}
              >
                <Ionicons name="information-circle" size={18} color={roleMeta.accent} />
                <Text
                  style={[
                    styles.infoBoxText,
                    { color: roleMeta.badgeText, fontSize: scaleFont(14) },
                  ]}
                >
                  {roleMeta.note}
                </Text>
              </View>
            ) : null}

            {errorMsg ? (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.errorContainer,
                    borderColor: colors.error,
                  },
                ]}
              >
                <Ionicons name="alert-circle" size={20} color={colors.error} />
                <Text
                  style={[
                    styles.errorBannerText,
                    { color: colors.error, fontSize: scaleFont(14) },
                  ]}
                >
                  {errorMsg}
                </Text>
              </View>
            ) : null}

            <KineticInput
              label={roleMeta.nameLabel}
              placeholder={roleMeta.namePlaceholder}
              value={name}
              onChangeText={(v) => {
                setName(v);
                if (errorMsg) setErrorMsg("");
              }}
              autoCapitalize="words"
              leftIcon={role === "ngo" ? "business-outline" : "person-outline"}
            />

            <KineticInput
              label="Email address"
              placeholder="you@example.com"
              value={email}
              onChangeText={(v) => {
                setEmail(v);
                if (errorMsg) setErrorMsg("");
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              leftIcon="mail-outline"
            />

            <KineticInput
              label="Password"
              placeholder="At least 6 characters"
              secureTextEntry
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                if (errorMsg) setErrorMsg("");
              }}
              leftIcon="lock-closed-outline"
              helperText="Use 6 or more characters you can easily remember."
            />

            <KineticInput
              label="Confirm password"
              placeholder="Re-enter your password"
              secureTextEntry
              value={confirmPassword}
              onChangeText={(v) => {
                setConfirmPassword(v);
                if (errorMsg) setErrorMsg("");
              }}
              leftIcon="shield-checkmark-outline"
              error={passwordsMismatch ? "Passwords do not match yet." : undefined}
            />

            {/* Terms Consent Checkbox */}
            <Pressable
              onPress={() => {
                setAgreed((prev) => !prev);
                if (errorMsg) setErrorMsg("");
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: agreed }}
              style={styles.checkboxRow}
            >
              <View
                style={[
                  styles.checkbox,
                  {
                    borderColor: agreed ? colors.accent : colors.border,
                    backgroundColor: agreed ? colors.accent : colors.surface,
                  },
                ]}
              >
                {agreed && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
              </View>
              <Text
                style={[
                  styles.checkboxLabel,
                  { color: colors.mutedForeground, fontSize: scaleFont(14) },
                ]}
              >
                I agree to the ElderConnect Terms of Service and Privacy Policy.
              </Text>
            </Pressable>

            {loading ? (
              <View style={[styles.loadingBtn, { backgroundColor: colors.accent }]}>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.loadingBtnText}>Creating account...</Text>
              </View>
            ) : (
              <KineticButton
                title="Create Account"
                onPress={signup}
                variant="filled"
                size="large"
                style={{ width: "100%" }}
              />
            )}

            <View style={styles.loginFooter}>
              <Text style={[styles.loginPrompt, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                Already have an account?{" "}
              </Text>
              <Pressable
                onPress={() => navigation.navigate("Login")}
                accessibilityRole="button"
              >
                <Text style={[styles.loginLink, { color: colors.accent, fontSize: scaleFont(15) }]}>
                  Log in
                </Text>
              </Pressable>
            </View>
          </KineticCard>
        </ScrollView>
      </KeyboardAvoidingView>

      <RoleSelectModal
        visible={isRoleModalVisible}
        onClose={() => setRoleModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "100%",
    maxWidth: 480,
    padding: 28,
  },
  roleTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    flexWrap: "wrap",
    gap: 8,
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: kineticRadii.full,
  },
  roleBadgeText: {
    fontFamily: appFontFamily,
    fontWeight: "700",
  },
  changeRoleText: {
    fontFamily: appFontFamily,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  title: {
    fontFamily: displayFontFamily,
    fontWeight: "800",
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: appFontFamily,
    lineHeight: 22,
    marginBottom: 18,
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    marginBottom: 18,
  },
  infoBoxText: {
    fontFamily: appFontFamily,
    flex: 1,
    lineHeight: 20,
    fontWeight: "500",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    marginBottom: 18,
  },
  errorBannerText: {
    fontFamily: appFontFamily,
    fontWeight: "600",
    flex: 1,
    lineHeight: 20,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 20,
    paddingVertical: 4,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkboxLabel: {
    fontFamily: appFontFamily,
    flex: 1,
    lineHeight: 21,
  },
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
  loginFooter: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  loginPrompt: {
    fontFamily: appFontFamily,
  },
  loginLink: {
    fontFamily: appFontFamily,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});
