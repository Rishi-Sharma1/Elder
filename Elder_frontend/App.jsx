import { useEffect } from "react";
import { Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppNavigator from "./src/navigation/AppNavigator";
import { AuthProvider } from "./src/context/AuthContext";
import { AccessibilityProvider } from "./src/context/AccessibilityContext";
import { AccessibilityModal } from "./src/components/AccessibilityControls";

export default function App() {
  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;

    // Load legible fonts for seniors (Atkinson Hyperlegible + Plus Jakarta Sans)
    const fontId = "elder-connect-fonts";
    if (!document.getElementById(fontId)) {
      const link = document.createElement("link");
      link.id = fontId;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap";
      document.head.appendChild(link);
    }

    // Global web CSS fixes: prevent Times New Roman leak, style autofill, improve focus rings
    const styleId = "elder-connect-base-css";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        html, body, #root {
          background-color: #FAF8F5;
          color: #18222F;
          font-family: "Atkinson Hyperlegible", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
          margin: 0;
          padding: 0;
        }
        button, input, textarea, select {
          font-family: "Atkinson Hyperlegible", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus,
        input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 1000px #FFFFFF inset !important;
          -webkit-text-fill-color: #18222F !important;
          caret-color: #18222F !important;
          border-radius: 10px;
          transition: background-color 5000s ease-in-out 0s;
        }
        *:focus-visible {
          outline: 3px solid #0F766E !important;
          outline-offset: 2px;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <SafeAreaProvider>
      <AccessibilityProvider>
        <AuthProvider>
          <StatusBar style="dark" />
          <AppNavigator />
          <AccessibilityModal />
        </AuthProvider>
      </AccessibilityProvider>
    </SafeAreaProvider>
  );
}
