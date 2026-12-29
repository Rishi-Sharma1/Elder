import React, { useState, useRef, useContext, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
  kineticShadows,
} from "../theme/kineticTokens";

// Web Speech API helpers
const getSpeechRecognition = () => {
  if (Platform.OS !== "web") return null;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  return SR ? new SR() : null;
};

const speakText = (text, onEnd) => {
  if (Platform.OS !== "web" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.9;
  utterance.pitch = 1.0;
  const hasHindi = /[\u0900-\u097F]/.test(text);
  utterance.lang = hasHindi ? "hi-IN" : "en-US";
  if (onEnd) {
    utterance.onend = onEnd;
  }
  window.speechSynthesis.speak(utterance);
};

export default function CompanionScreen() {
  const { user } = useContext(AuthContext);
  const { colors, scaleFont } = useAccessibility();

  const [messages, setMessages] = useState([
    {
      id: "1",
      role: "assistant",
      content: `Hello ${user?.name || "there"}! I'm your virtual companion. I'm here to chat, listen, or help gently remind you about your medicines or volunteers. How are you feeling today?`,
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const flatListRef = useRef();
  const recognitionRef = useRef(null);
  const pendingVoiceText = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const startPulse = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 550, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 550, useNativeDriver: true }),
      ])
    ).start();
  }, [pulseAnim]);

  const stopPulse = useCallback(() => {
    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  }, [pulseAnim]);

  const startListening = () => {
    const recognition = getSpeechRecognition();
    if (!recognition) {
      if (Platform.OS === "web") {
        window.alert("Speech recognition is not supported in this browser. Please use Chrome.");
      }
      return;
    }

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "hi-IN";

    recognition.onstart = () => {
      setIsListening(true);
      startPulse();
    };

    recognition.onresult = (event) => {
      let finalTranscript = "";
      for (let i = 0; i < event.results.length; i++) {
        finalTranscript += event.results[i][0].transcript;
      }
      setInputText(finalTranscript);
      pendingVoiceText.current = finalTranscript;
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
      stopPulse();
      pendingVoiceText.current = null;
    };

    recognition.onend = () => {
      setIsListening(false);
      stopPulse();
      if (pendingVoiceText.current && pendingVoiceText.current.trim()) {
        setTimeout(() => {
          handleSendVoice(pendingVoiceText.current.trim());
          pendingVoiceText.current = null;
        }, 200);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    stopPulse();
  };

  const toggleListening = () => {
    if (isListening) stopListening();
    else startListening();
  };

  const sendToAI = async (text, autoRestartMic = false) => {
    const userMessage = { id: Date.now().toString(), role: "user", content: text };
    const history = messages.map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setLoading(true);

    try {
      const response = await api.post("/elder/chat", {
        message: userMessage.content,
        history,
      });

      const aiMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.data.reply,
      };

      setMessages((prev) => [...prev, aiMessage]);
      if (voiceEnabled) {
        speakText(
          response.data.reply,
          autoRestartMic ? () => setTimeout(() => startListening(), 300) : undefined
        );
      }
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "I'm having a little trouble connecting right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendVoice = (voiceText) => {
    if (!voiceText) return;
    sendToAI(voiceText, true);
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    if (isListening) stopListening();
    sendToAI(inputText.trim(), false);
  };

  const quickPrompts = [
    "Remind me to drink water",
    "What should I eat today?",
    "Tell me a cheerful story",
  ];

  const renderMessage = ({ item }) => {
    const isUser = item.role === "user";
    return (
      <View
        style={[
          styles.bubbleRow,
          isUser ? styles.bubbleRowUser : styles.bubbleRowAI,
        ]}
      >
        {!isUser && (
          <View style={[styles.botAvatar, { backgroundColor: colors.accentContainer }]}>
            <Ionicons name="sparkles" size={16} color={colors.accent} />
          </View>
        )}

        <View
          style={[
            styles.messageBubble,
            isUser
              ? { backgroundColor: colors.accent, borderBottomRightRadius: 6 }
              : [
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.borderVariant,
                    borderWidth: 1,
                    borderBottomLeftRadius: 6,
                  },
                  kineticShadows.sm,
                ],
          ]}
        >
          <Text
            style={[
              styles.messageText,
              {
                color: isUser ? "#FFFFFF" : colors.foreground,
                fontSize: scaleFont(16),
                lineHeight: scaleFont(24),
              },
            ]}
          >
            {item.content}
          </Text>

          {!isUser && voiceEnabled && (
            <TouchableOpacity
              style={[styles.replayButton, { backgroundColor: colors.accentContainer }]}
              onPress={() => speakText(item.content)}
              accessibilityRole="button"
              accessibilityLabel="Read message aloud"
            >
              <Ionicons name="volume-high-outline" size={15} color={colors.accentForegroundContainer} />
              <Text style={[styles.replayText, { color: colors.accentForegroundContainer }]}>
                Listen
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["bottom", "left", "right"]}>
      {/* Top Helper Bar */}
      <View
        style={[
          styles.voiceBar,
          { backgroundColor: colors.surface, borderBottomColor: colors.borderVariant },
        ]}
      >
        <View style={styles.companionInfo}>
          <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
          <Text style={[styles.companionTitle, { color: colors.foreground, fontSize: scaleFont(15) }]}>
            24/7 AI Companion • English & Hindi
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.voiceToggle,
            {
              backgroundColor: voiceEnabled ? colors.accentContainer : colors.backgroundContainerLow,
              borderColor: voiceEnabled ? colors.accent : colors.border,
            },
          ]}
          onPress={() => setVoiceEnabled(!voiceEnabled)}
          accessibilityRole="button"
        >
          <Ionicons
            name={voiceEnabled ? "volume-high" : "volume-mute"}
            size={16}
            color={voiceEnabled ? colors.accentForegroundContainer : colors.mutedForeground}
          />
          <Text
            style={[
              styles.voiceToggleText,
              {
                color: voiceEnabled ? colors.accentForegroundContainer : colors.mutedForeground,
                fontSize: scaleFont(13),
              },
            ]}
          >
            {voiceEnabled ? "Voice On" : "Voice Off"}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.listContainer}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListFooterComponent={
            messages.length === 1 ? (
              <View style={styles.promptsWrap}>
                <Text style={[styles.promptsLabel, { color: colors.mutedForeground, fontSize: scaleFont(13) }]}>
                  Try asking:
                </Text>
                <View style={styles.promptsRow}>
                  {quickPrompts.map((p) => (
                    <TouchableOpacity
                      key={p}
                      onPress={() => sendToAI(p, false)}
                      style={[
                        styles.promptChip,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                      ]}
                    >
                      <Text style={[styles.promptText, { color: colors.accent, fontSize: scaleFont(14) }]}>
                        {p}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : loading ? (
              <View style={styles.typingRow}>
                <ActivityIndicator size="small" color={colors.accent} />
                <Text style={[styles.typingText, { color: colors.mutedForeground }]}>
                  Thinking...
                </Text>
              </View>
            ) : null
          }
        />

        {/* Composer */}
        <View
          style={[
            styles.inputContainer,
            { backgroundColor: colors.surface, borderTopColor: colors.borderVariant },
          ]}
        >
          <View style={styles.inputInner}>
            <TouchableOpacity
              style={[
                styles.micButton,
                {
                  backgroundColor: isListening ? colors.errorContainer : colors.backgroundContainerLow,
                  borderColor: isListening ? colors.error : colors.border,
                },
              ]}
              onPress={toggleListening}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel={isListening ? "Stop listening" : "Speak message"}
            >
              {isListening ? (
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <Ionicons name="stop" size={22} color={colors.error} />
                </Animated.View>
              ) : (
                <Ionicons name="mic" size={22} color={colors.accent} />
              )}
            </TouchableOpacity>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.foreground,
                  fontSize: scaleFont(16),
                },
                Platform.OS === "web" && { outlineStyle: "none" },
              ]}
              placeholder={isListening ? "Listening..." : "Type your message or tap the mic..."}
              placeholderTextColor={isListening ? colors.error : colors.placeholder}
              value={inputText}
              onChangeText={setInputText}
              editable={!loading}
              multiline
            />

            <TouchableOpacity
              style={[
                styles.sendButton,
                { backgroundColor: colors.accent },
                (!inputText.trim() || loading) && { opacity: 0.45 },
              ]}
              onPress={handleSend}
              disabled={!inputText.trim() || loading}
              accessibilityRole="button"
              accessibilityLabel="Send message"
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Ionicons name="send" size={20} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  voiceBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 12,
  },
  companionInfo: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  companionTitle: { fontFamily: displayFontFamily, fontWeight: "700" },
  voiceToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: kineticRadii.full,
    borderWidth: 1,
  },
  voiceToggleText: { fontFamily: appFontFamily, fontWeight: "700" },

  listContainer: {
    padding: 16,
    gap: 14,
    maxWidth: 820,
    width: "100%",
    alignSelf: "center",
    flexGrow: 1,
  },
  bubbleRow: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  bubbleRowUser: { justifyContent: "flex-end" },
  bubbleRowAI: { justifyContent: "flex-start" },
  botAvatar: {
    width: 34,
    height: 34,
    borderRadius: kineticRadii.full,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  messageBubble: {
    maxWidth: "82%",
    padding: 14,
    borderRadius: 18,
  },
  messageText: { fontFamily: appFontFamily },
  replayButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 10,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: kineticRadii.full,
  },
  replayText: { fontFamily: appFontFamily, fontSize: 13, fontWeight: "700" },

  promptsWrap: { marginTop: 8, gap: 8 },
  promptsLabel: { fontFamily: appFontFamily, fontWeight: "600" },
  promptsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  promptChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: kineticRadii.full,
    borderWidth: 1,
  },
  promptText: { fontFamily: appFontFamily, fontWeight: "600" },

  typingRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 },
  typingText: { fontFamily: appFontFamily, fontSize: 14 },

  inputContainer: {
    borderTopWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  inputInner: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    maxWidth: 820,
    width: "100%",
    alignSelf: "center",
  },
  micButton: {
    width: 48,
    height: 48,
    borderRadius: kineticRadii.full,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    borderRadius: kineticRadii.lg,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    fontFamily: appFontFamily,
    minHeight: 48,
    maxHeight: 120,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: kineticRadii.full,
    justifyContent: "center",
    alignItems: "center",
  },
});
