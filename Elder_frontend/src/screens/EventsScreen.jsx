import { useContext, useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import api from "../api";
import KineticCard from "../components/KineticCard";
import KineticInput from "../components/KineticInput";
import KineticButton from "../components/KineticButton";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
  kineticShadows,
} from "../theme/kineticTokens";

const SUGGESTIONS = {
  cities: ["Bhopal", "Indore", "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Ahmedabad", "Chennai", "Kolkata", "Pune", "Jaipur", "Lucknow", "Nagpur", "Noida", "Gurgaon", "Chandigarh"],
  states: ["Madhya Pradesh", "Maharashtra", "Delhi", "Karnataka", "Telangana", "Gujarat", "Tamil Nadu", "West Bengal", "Rajasthan", "Uttar Pradesh", "Haryana", "Punjab"],
};

export default function EventsScreen() {
  const { user } = useContext(AuthContext);
  const { colors, scaleFont } = useAccessibility();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [locality, setLocality] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");

  const [citySuggestions, setCitySuggestions] = useState([]);
  const [stateSuggestions, setStateSuggestions] = useState([]);
  const [creating, setCreating] = useState(false);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/events");
      setEvents(res.data || []);
    } catch (err) {
      console.error("EVENTS FETCH ERROR:", err.response?.data || err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleCreateEvent = async () => {
    const fullLocation = `${locality}, ${city}, ${state}`;
    if (!title || !description || !date || !locality || !city || !state) {
      if (Platform.OS === "web") window.alert("Please fill in all fields.");
      else Alert.alert("Error", "Please fill in all fields.");
      return;
    }
    try {
      setCreating(true);
      await api.post("/events", {
        title,
        description,
        date: date.toISOString(),
        location: fullLocation,
      });
      if (Platform.OS === "web") window.alert("Event created successfully!");
      else Alert.alert("Success", "Event created successfully!");
      setTitle("");
      setDescription("");
      setDate(new Date());
      setLocality("");
      setCity("");
      setState("");
      fetchEvents();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create event";
      if (Platform.OS === "web") window.alert(msg);
      else Alert.alert("Error", msg);
    } finally {
      setCreating(false);
    }
  };

  const handleCityChange = (val) => {
    setCity(val);
    setCitySuggestions(
      val.length > 0
        ? SUGGESTIONS.cities.filter((c) => c.toLowerCase().includes(val.toLowerCase()))
        : []
    );
  };

  const handleStateChange = (val) => {
    setState(val);
    setStateSuggestions(
      val.length > 0
        ? SUGGESTIONS.states.filter((s) => s.toLowerCase().includes(val.toLowerCase()))
        : []
    );
  };

  const onChangeDate = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === "ios");
    setDate(currentDate);
  };

  const handleJoinEvent = async (eventId) => {
    try {
      await api.post(`/events/${eventId}/join`);
      if (Platform.OS === "web") window.alert("Joined event successfully!");
      else Alert.alert("Success", "Joined event successfully!");
      fetchEvents();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to join event";
      if (Platform.OS === "web") window.alert(msg);
      else Alert.alert("Error", msg);
    }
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
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(28) }]}>
          Community Events
        </Text>
        <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
          Explore gatherings, wellness camps, and local initiatives hosted by partner NGOs.
        </Text>

        {user.role === "ngo" && (
          <KineticCard style={styles.createCard}>
            <Text style={[styles.createTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
              Post a New Event
            </Text>

            <KineticInput
              label="Event title"
              placeholder="Example: Morning Yoga & Health Check"
              value={title}
              onChangeText={setTitle}
              autoCapitalize="sentences"
            />
            <KineticInput
              label="Description"
              placeholder="Tell seniors and volunteers what to expect..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              autoCapitalize="sentences"
            />

            {Platform.OS === "web" ? (
              <KineticInput
                label="Event date (YYYY-MM-DD)"
                placeholder="YYYY-MM-DD"
                value={date.toISOString().split("T")[0]}
                onChangeText={(val) => {
                  const parsed = new Date(val);
                  if (!isNaN(parsed.getTime())) setDate(parsed);
                }}
                leftIcon="calendar-outline"
              />
            ) : (
              <View style={{ marginBottom: 16 }}>
                <TouchableOpacity
                  style={[styles.dateBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Ionicons name="calendar-outline" size={20} color={colors.accent} />
                  <Text style={{ color: colors.foreground, fontFamily: appFontFamily, fontSize: 16 }}>
                    {date.toDateString()}
                  </Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={onChangeDate}
                    minimumDate={new Date()}
                  />
                )}
              </View>
            )}

            <KineticInput
              label="Locality / Area"
              placeholder="Street or neighborhood"
              value={locality}
              onChangeText={setLocality}
              autoCapitalize="words"
            />

            <View style={{ zIndex: 10 }}>
              <KineticInput
                label="City / District"
                placeholder="Enter city"
                value={city}
                onChangeText={handleCityChange}
                autoCapitalize="words"
              />
              {citySuggestions.length > 0 && (
                <View style={[styles.suggestions, kineticShadows.md, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  {citySuggestions.map((item) => (
                    <TouchableOpacity
                      key={item}
                      onPress={() => {
                        setCity(item);
                        setCitySuggestions([]);
                      }}
                      style={[styles.suggestionItem, { borderBottomColor: colors.borderVariant }]}
                    >
                      <Text style={{ color: colors.foreground, fontFamily: appFontFamily }}>{item}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            <View style={{ zIndex: 5 }}>
              <KineticInput
                label="State"
                placeholder="Enter state"
                value={state}
                onChangeText={handleStateChange}
                autoCapitalize="words"
              />
              {stateSuggestions.length > 0 && (
                <View style={[styles.suggestions, kineticShadows.md, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  {stateSuggestions.map((item) => (
                    <TouchableOpacity
                      key={item}
                      onPress={() => {
                        setState(item);
                        setStateSuggestions([]);
                      }}
                      style={[styles.suggestionItem, { borderBottomColor: colors.borderVariant }]}
                    >
                      <Text style={{ color: colors.foreground, fontFamily: appFontFamily }}>{item}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            <KineticButton
              title={creating ? "Creating Event..." : "Create Event"}
              onPress={handleCreateEvent}
              disabled={creating}
              variant="filled"
              icon={<Ionicons name="add-circle" size={20} color="#FFFFFF" />}
            />
          </KineticCard>
        )}

        <View style={styles.list}>
          {events.length > 0 ? (
            events.map((evt) => {
              const isVolunteerJoined = evt.volunteers?.includes(user._id);
              return (
                <KineticCard key={evt._id} style={styles.card}>
                  <View style={styles.info}>
                    <Text style={[styles.title, { color: colors.foreground, fontSize: scaleFont(19) }]}>
                      {evt.title}
                    </Text>
                    <Text style={[styles.desc, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                      {evt.description}
                    </Text>

                    <View style={styles.metaRow}>
                      <Ionicons name="calendar-outline" size={16} color={colors.accent} />
                      <Text style={[styles.meta, { color: colors.foreground, fontSize: scaleFont(14) }]}>
                        {new Date(evt.date).toDateString()}
                      </Text>
                    </View>
                    <View style={styles.metaRow}>
                      <Ionicons name="location-outline" size={16} color={colors.secondary} />
                      <Text style={[styles.meta, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                        {evt.location}
                      </Text>
                    </View>
                    {evt.ngo?.name ? (
                      <View style={styles.metaRow}>
                        <Ionicons name="business-outline" size={16} color={colors.info} />
                        <Text style={[styles.ngoName, { color: colors.info, fontSize: scaleFont(14) }]}>
                          Hosted by {evt.ngo.name}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {user.role === "volunteer" && (
                    <KineticButton
                      title={isVolunteerJoined ? "Joined" : "Join to Volunteer"}
                      variant={isVolunteerJoined ? "tonal" : "filled"}
                      onPress={() => handleJoinEvent(evt._id)}
                      disabled={isVolunteerJoined}
                    />
                  )}
                  {user.role === "elder" && (
                    <View style={[styles.elderBadge, { backgroundColor: colors.accentContainer }]}>
                      <Ionicons name="heart" size={15} color={colors.accent} />
                      <Text style={[styles.elderBadgeText, { color: colors.accentForegroundContainer }]}>
                        You're Invited!
                      </Text>
                    </View>
                  )}
                </KineticCard>
              );
            })
          ) : (
            <KineticCard variant="filled" style={styles.emptyCard}>
              <Ionicons name="calendar-outline" size={44} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
                No community events posted yet.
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
  content: { padding: 20, maxWidth: 880, width: "100%", alignSelf: "center" },
  heading: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 4 },
  subheading: { fontFamily: appFontFamily, marginBottom: 20, lineHeight: 23 },
  createCard: { padding: 22, marginBottom: 24 },
  createTitle: { fontFamily: displayFontFamily, fontWeight: "700", marginBottom: 16 },
  dateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: kineticRadii.md,
    borderWidth: 1.5,
  },
  suggestions: {
    position: "absolute",
    top: 82,
    left: 0,
    right: 0,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    maxHeight: 160,
    overflow: "hidden",
    zIndex: 20,
  },
  suggestionItem: { padding: 12, borderBottomWidth: 1 },
  list: { gap: 14 },
  card: { padding: 20 },
  info: { gap: 8, marginBottom: 14 },
  title: { fontFamily: displayFontFamily, fontWeight: "700" },
  desc: { fontFamily: appFontFamily, lineHeight: 22 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  meta: { fontFamily: appFontFamily, flex: 1 },
  ngoName: { fontFamily: appFontFamily, fontWeight: "600" },
  elderBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: kineticRadii.full,
    alignSelf: "flex-start",
  },
  elderBadgeText: { fontFamily: appFontFamily, fontWeight: "700", fontSize: 13 },
  emptyCard: { alignItems: "center", padding: 36, gap: 10 },
  emptyText: { fontFamily: appFontFamily, textAlign: "center" },
});
