import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Pressable,
  Modal,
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
import KineticInput from "../components/KineticInput";
import KineticButton from "../components/KineticButton";
import RoleSelectModal from "../components/RoleSelectModal";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRoleModalVisible, setRoleModalVisible] = useState(false);
  const [forgotVisible, setForgotVisible] = useState(false);

  const { login } = useContext(AuthContext);
  const { colors, scaleFont } = useAccessibility();

  const handleLogin = async () => {
    setErrorMsg("");
    if (!email.trim() || !password) {
      setErrorMsg("Please enter both your email address and password.");
      return;
    }

    try {
      setLoading(true);
      await login(email.trim(), password);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "We could not sign you in. Please check your email and password.";
      setErrorMsg(msg);
      if (Platform.OS !== "web") {
        Alert.alert("Login Failed", msg);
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
          contentContainerStyle={styles.wrapper}
          keyboardShouldPersistTaps="handled"
        >
          <KineticCard style={[styles.card, kineticShadows.md]}>
            {/* Brand Header */}
            <View style={styles.brandHeader}>
              <View style={[styles.logoBadge, { backgroundColor: colors.accentContainer }]}>
                <Ionicons name="heart-half" size={26} color={colors.accent} />
              </View>
              <Text style={[styles.title, { color: colors.foreground, fontSize: scaleFont(26) }]}>
                Welcome back
              </Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
                Sign in to ElderConnect for seniors, volunteers & NGOs
              </Text>
            </View>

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
                <Text style={[styles.errorBannerText, { color: colors.error, fontSize: scaleFont(14) }]}>
                  {errorMsg}
                </Text>
              </View>
            ) : null}

            <KineticInput
              label="Email address"
              placeholder="you@example.com"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChangeText={(val) => {
                setEmail(val);
                if (errorMsg) setErrorMsg("");
              }}
              keyboardType="email-address"
              leftIcon="mail-outline"
            />

            <KineticInput
              label="Password"
              placeholder="Enter your password"
              secureTextEntry
              autoComplete="password"
              value={password}
              onChangeText={(val) => {
                setPassword(val);
                if (errorMsg) setErrorMsg("");
              }}
              leftIcon="lock-closed-outline"
              style={{ marginBottom: 8 }}
            />

            <Pressable
              onPress={() => setForgotVisible(true)}
              accessibilityRole="button"
              style={styles.forgotBtn}
            >
              <Text style={[styles.forgotText, { color: colors.accent, fontSize: scaleFont(14) }]}>
                Forgot password?
              </Text>
            </Pressable>

            <View style={styles.buttonContainer}>
              {loading ? (
                <View style={[styles.loadingBtn, { backgroundColor: colors.accent }]}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.loadingBtnText}>Signing in...</Text>
                </View>
              ) : (
                <KineticButton
                  title="Log In"
                  onPress={handleLogin}
                  variant="filled"
                  size="large"
                  style={{ width: "100%" }}
                />
              )}
            </View>

            <View style={[styles.dividerRow]}>
              <View style={[styles.dividerLine, { backgroundColor: colors.borderVariant }]} />
              <Text style={[styles.dividerText, { color: colors.mutedForeground, fontSize: scaleFont(13) }]}>
                New to ElderConnect?
              </Text>
              <View style={[styles.dividerLine, { backgroundColor: colors.borderVariant }]} />
            </View>

            <KineticButton
              title="Create a New Account"
              onPress={() => setRoleModalVisible(true)}
              variant="outlined"
              size="medium"
              style={{ width: "100%" }}
            />
          </KineticCard>

          <View style={styles.helpNote}>
            <Ionicons name="help-circle-outline" size={18} color={colors.mutedForeground} />
            <Text style={[styles.helpText, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
              Need help signing in? A family member or caregiver can assist you anytime.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Forgot Password Info Modal */}
      <Modal
        visible={forgotVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setForgotVisible(false)}
      >
        <Pressable
          style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setForgotVisible(false)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.borderVariant },
              kineticShadows.lg,
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
              Reset your password
            </Text>
            <Text style={[styles.modalBody, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              Self-service password resets are coming soon. Please contact your partner NGO
              coordinator or ElderConnect support administrator to regain access to your account.
            </Text>
            <KineticButton
              title="Got it"
              variant="filled"
              onPress={() => setForgotVisible(false)}
              style={{ marginTop: 18, width: "100%" }}
            />
          </Pressable>
        </Pressable>
      </Modal>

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
  wrapper: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    padding: 28,
  },
  brandHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  logoBadge: {
    width: 54,
    height: 54,
    borderRadius: kineticRadii.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    fontFamily: displayFontFamily,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: appFontFamily,
    textAlign: "center",
    lineHeight: 23,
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
  forgotBtn: {
    alignSelf: "flex-end",
    paddingVertical: 6,
    marginBottom: 16,
  },
  forgotText: {
    fontFamily: appFontFamily,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  buttonContainer: {
    marginBottom: 20,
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
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontFamily: appFontFamily,
    fontWeight: "500",
  },
  helpNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    maxWidth: 420,
    marginTop: 18,
    paddingHorizontal: 8,
  },
  helpText: {
    fontFamily: appFontFamily,
    flex: 1,
    lineHeight: 20,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    borderRadius: kineticRadii.xl,
    borderWidth: 1,
    padding: 24,
  },
  modalTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    marginBottom: 10,
  },
  modalBody: {
    fontFamily: appFontFamily,
    lineHeight: 23,
  },
});
