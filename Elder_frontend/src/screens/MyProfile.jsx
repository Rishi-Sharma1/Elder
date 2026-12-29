import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Platform,
  Alert,
} from "react-native";
import { useContext, useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import useResponsive from "../hooks/useResponsive";
import api from "../api";
import * as ImagePicker from "expo-image-picker";
import { useNavigation } from "@react-navigation/native";
import KineticCard from "../components/KineticCard";
import KineticButton from "../components/KineticButton";
import KineticInput from "../components/KineticInput";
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

export default function MyProfile() {
  const { user, login, logout, loading } = useContext(AuthContext);
  const { colors, scaleFont, openAccessibilityModal } = useAccessibility();
  const { isMobile } = useResponsive();

  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [gender, setGender] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [idImage, setIdImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [locality, setLocality] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [stateSuggestions, setStateSuggestions] = useState([]);

  const navigation = useNavigation();

  useEffect(() => {
    if (!user && !loading) {
      navigation.reset({
        index: 0,
        routes: [{ name: "Login" }],
      });
    }
  }, [user, loading, navigation]);

  useEffect(() => {
    if (user) {
      setPhone(user.phone || "");
      const addr = user.address || "";
      const parts = addr.split(",").map((p) => p.trim());
      setLocality(parts[0] || "");
      setCity(parts[1] || "");
      setState(parts[2] || "");
      setAddress(addr);
      setGender(user.gender || "");
      setEmergencyContact(user.emergencyContact || "");
      setProfilePhoto(user.profilePhoto || null);
    }
  }, [user]);

  if (loading || !user) return null;

  const notify = (title, message) => {
    if (Platform.OS === "web") {
      window.alert(message);
    } else {
      Alert.alert(title, message);
    }
  };

  const MAX_PROFILE_BYTES = 100 * 1024;
  const MAX_ID_BYTES = 200 * 1024;

  const checkImageSize = async (asset, maxBytes, label) => {
    let bytes = asset?.fileSize || 0;
    if (!bytes && Platform.OS === "web" && asset?.uri) {
      try {
        const res = await fetch(asset.uri);
        const blob = await res.blob();
        bytes = blob.size;
      } catch {
        // Fallback to backend validation
      }
    }
    if (bytes > maxBytes) {
      const maxKB = Math.round(maxBytes / 1024);
      const actualKB = Math.round(bytes / 1024);
      notify(
        "Image Too Large",
        `${label} must be ${maxKB} KB or smaller. Selected image is ${actualKB} KB.`
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      notify("Permission Required", "Please allow photo library access to upload your ID.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.6,
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      const ok = await checkImageSize(asset, MAX_ID_BYTES, "ID document");
      if (ok) setIdImage(asset.uri);
    }
  };

  const uploadImage = async () => {
    if (!idImage) return null;
    const data = new FormData();
    if (Platform.OS === "web") {
      const res = await fetch(idImage);
      const blob = await res.blob();
      data.append("file", blob);
    } else {
      data.append("file", { uri: idImage, type: "image/jpeg", name: "id.jpg" });
    }
    data.append("upload_preset", "elder_verify");
    data.append("cloud_name", "rishisharma");

    const res = await fetch("https://api.cloudinary.com/v1_1/rishisharma/image/upload", {
      method: "POST",
      body: data,
    });
    const json = await res.json();
    return json.secure_url;
  };

  const pickProfilePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      notify("Permission Required", "Please allow photo library access to update your photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
      aspect: [1, 1],
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      const ok = await checkImageSize(asset, MAX_PROFILE_BYTES, "Profile photo");
      if (ok) setProfilePhoto(asset.uri);
    }
  };

  const uploadProfileImage = async () => {
    if (!profilePhoto || profilePhoto.startsWith("http")) return profilePhoto;
    const data = new FormData();
    if (Platform.OS === "web") {
      const res = await fetch(profilePhoto);
      const blob = await res.blob();
      data.append("file", blob);
    } else {
      data.append("file", { uri: profilePhoto, type: "image/jpeg", name: "profile.jpg" });
    }
    data.append("upload_preset", "elder_verify");
    data.append("cloud_name", "rishisharma");

    const res = await fetch("https://api.cloudinary.com/v1_1/rishisharma/image/upload", {
      method: "POST",
      body: data,
    });
    const json = await res.json();
    return json.secure_url;
  };

  const handleCityChange = (text) => {
    setCity(text);
    if (text.length > 1) {
      setCitySuggestions(
        SUGGESTIONS.cities.filter((c) => c.toLowerCase().includes(text.toLowerCase()))
      );
    } else {
      setCitySuggestions([]);
    }
  };

  const handleStateChange = (text) => {
    setState(text);
    if (text.length > 1) {
      setStateSuggestions(
        SUGGESTIONS.states.filter((s) => s.toLowerCase().includes(text.toLowerCase()))
      );
    } else {
      setStateSuggestions([]);
    }
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setPhone(user.phone || "");
    const addr = user.address || "";
    const parts = addr.split(",").map((p) => p.trim());
    setLocality(parts[0] || "");
    setCity(parts[1] || "");
    setState(parts[2] || "");
    setAddress(addr);
    setGender(user.gender || "");
    setEmergencyContact(user.emergencyContact || "");
    setProfilePhoto(user.profilePhoto || null);
    setIdImage(null);
    setCitySuggestions([]);
    setStateSuggestions([]);
  };

  const saveProfile = async () => {
    try {
      setUploading(true);
      let imageUrl = user.verification?.idFrontUrl || null;
      let finalProfilePhoto = user.profilePhoto;

      if (idImage) imageUrl = await uploadImage();
      if (profilePhoto && !profilePhoto.startsWith("http")) {
        finalProfilePhoto = await uploadProfileImage();
      } else if (profilePhoto) {
        finalProfilePhoto = profilePhoto;
      }

      const fullAddress = [locality, city, state].filter(Boolean).join(", ");

      const res = await api.put("/auth/update-profile", {
        phone,
        address: fullAddress,
        gender,
        emergencyContact,
        idFrontUrl: imageUrl,
        profilePhoto: finalProfilePhoto,
      });

      login(res.data);
      setIsEditing(false);
      notify("Profile Updated", "Your profile has been updated successfully.");
    } catch (err) {
      notify("Update Failed", "Failed to update profile. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const rawStatus = user?.verification?.status || "not_uploaded";
  const statusMeta = (() => {
    if (rawStatus === "approved" || rawStatus === "verified") {
      return { bg: colors.successContainer, text: colors.success, label: "Verified", icon: "checkmark-circle" };
    }
    if (rawStatus === "rejected") {
      return { bg: colors.errorContainer, text: colors.error, label: "Rejected", icon: "close-circle" };
    }
    if (rawStatus === "pending") {
      return { bg: colors.secondaryContainer, text: colors.secondaryForegroundContainer, label: "Pending Review", icon: "time" };
    }
    return { bg: colors.backgroundContainerHigh, text: colors.mutedForeground, label: "Not Verified", icon: "shield-outline" };
  })();

  const roleMeta = (() => {
    if (user.role === "elder") return { label: "Elder / Senior", bg: colors.accentContainer, text: colors.accentForegroundContainer };
    if (user.role === "volunteer") return { label: "Volunteer", bg: colors.secondaryContainer, text: colors.secondaryForegroundContainer };
    if (user.role === "ngo") return { label: "Partner NGO", bg: colors.infoContainer, text: colors.infoForegroundContainer };
    return { label: "Administrator", bg: colors.accentContainer, text: colors.accentForegroundContainer };
  })();

  const formattedAddress = [locality, city, state].filter(Boolean).join(", ");

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, isMobile && styles.scrollContentMobile]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Page Heading */}
        <View style={styles.pageHeader}>
          <Text style={[styles.pageTitle, { color: colors.foreground, fontSize: scaleFont(28) }]}>
            My Profile
          </Text>
          <Text style={[styles.pageSubtitle, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
            Manage your personal details, address, and ID verification.
          </Text>
        </View>

        {/* Hero Summary Card */}
        <KineticCard style={[styles.heroCard, kineticShadows.sm]}>
          <View style={[styles.heroRow, isMobile && styles.heroRowMobile]}>
            <TouchableOpacity
              onPress={isEditing ? pickProfilePhoto : undefined}
              disabled={!isEditing}
              activeOpacity={isEditing ? 0.8 : 1}
              accessibilityRole={isEditing ? "button" : "image"}
              accessibilityLabel="Profile photo"
              style={[
                styles.avatarWrap,
                { borderColor: colors.accent, backgroundColor: colors.accentContainer },
              ]}
            >
              {profilePhoto ? (
                <Image source={{ uri: profilePhoto }} style={styles.avatarImage} />
              ) : (
                <Text style={[styles.avatarInitial, { color: colors.accentForegroundContainer }]}>
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </Text>
              )}
              {isEditing && (
                <View style={[styles.cameraBadge, { backgroundColor: colors.accent, borderColor: colors.surface }]}>
                  <Ionicons name="camera" size={16} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>

            <View style={[styles.heroInfo, isMobile && { alignItems: "center" }]}>
              <Text style={[styles.userName, { color: colors.foreground, fontSize: scaleFont(24) }]}>
                {user?.name || "Member"}
              </Text>
              <Text style={[styles.userEmail, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                {user?.email}
              </Text>
              {isEditing && (
                <Text style={{ color: colors.mutedForeground, fontFamily: appFontFamily, fontSize: scaleFont(12), marginTop: 2 }}>
                  Tap photo to change (Max 100 KB • JPG, PNG, WebP)
                </Text>
              )}
              <View style={[styles.badgeRow, isMobile && { justifyContent: "center" }]}>
                <View style={[styles.pill, { backgroundColor: roleMeta.bg }]}>
                  <Text style={[styles.pillText, { color: roleMeta.text }]}>{roleMeta.label}</Text>
                </View>
                <View style={[styles.pill, { backgroundColor: statusMeta.bg }]}>
                  <Ionicons name={statusMeta.icon} size={14} color={statusMeta.text} />
                  <Text style={[styles.pillText, { color: statusMeta.text }]}>{statusMeta.label}</Text>
                </View>
              </View>
            </View>

            {!isEditing && (
              <KineticButton
                title="Edit Profile"
                variant="filled"
                size="small"
                icon={<Ionicons name="create-outline" size={18} color="#FFFFFF" />}
                onPress={() => setIsEditing(true)}
                style={isMobile ? { width: "100%" } : styles.editBtn}
              />
            )}
          </View>
        </KineticCard>

        {/* Balanced 2-Column Grid on Tablet/Desktop */}
        <View style={[styles.gridRow, isMobile && styles.gridCol]}>
          {/* Personal Details */}
          <KineticCard style={[styles.card, !isMobile && { flex: 1, marginBottom: 0 }]}>
            <View style={styles.cardHeaderRow}>
              <View style={[styles.cardIconWrap, { backgroundColor: colors.accentContainer }]}>
                <Ionicons name="person" size={18} color={colors.accent} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(18) }]}>
                Personal Details
              </Text>
            </View>

            {isEditing ? (
              <View>
                <KineticInput
                  label="Phone number"
                  placeholder="Enter your phone number"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                  leftIcon="call-outline"
                />

                {user?.role !== "ngo" && (
                  <KineticInput
                    label="Gender"
                    placeholder="e.g. Male, Female, Prefer not to say"
                    value={gender}
                    onChangeText={setGender}
                    autoCapitalize="words"
                    leftIcon="person-outline"
                  />
                )}

                {user?.role === "elder" && (
                  <KineticInput
                    label="Emergency contact"
                    placeholder="Family or caregiver phone number"
                    keyboardType="phone-pad"
                    value={emergencyContact}
                    onChangeText={setEmergencyContact}
                    leftIcon="medkit-outline"
                    style={{ marginBottom: 0 }}
                  />
                )}
              </View>
            ) : (
              <View style={styles.detailList}>
                <InfoRow
                  icon="call-outline"
                  label="Phone number"
                  value={phone || "Not provided yet"}
                  colors={colors}
                  scaleFont={scaleFont}
                />
                {user?.role !== "ngo" && (
                  <InfoRow
                    icon="person-outline"
                    label="Gender"
                    value={gender || "Not provided yet"}
                    colors={colors}
                    scaleFont={scaleFont}
                  />
                )}
                {user?.role === "elder" && (
                  <InfoRow
                    icon="medkit-outline"
                    label="Emergency contact"
                    value={emergencyContact || "Not provided yet"}
                    colors={colors}
                    scaleFont={scaleFont}
                  />
                )}
              </View>
            )}
          </KineticCard>

          {/* Address Card */}
          <KineticCard style={[styles.card, !isMobile && { flex: 1, marginBottom: 0 }]}>
            <View style={styles.cardHeaderRow}>
              <View style={[styles.cardIconWrap, { backgroundColor: colors.secondaryContainer }]}>
                <Ionicons name="location" size={18} color={colors.secondary} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(18) }]}>
                Address & Location
              </Text>
            </View>

            {isEditing ? (
              <View>
                <KineticInput
                  label="Locality / Area"
                  placeholder="Street or neighborhood"
                  value={locality}
                  onChangeText={setLocality}
                  autoCapitalize="words"
                  leftIcon="home-outline"
                />

                <View style={{ zIndex: 10 }}>
                  <KineticInput
                    label="City / District"
                    placeholder="Start typing your city"
                    value={city}
                    onChangeText={handleCityChange}
                    autoCapitalize="words"
                    leftIcon="business-outline"
                  />
                  {citySuggestions.length > 0 && (
                    <View
                      style={[
                        styles.suggestions,
                        kineticShadows.md,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                      ]}
                    >
                      {citySuggestions.map((s) => (
                        <TouchableOpacity
                          key={s}
                          onPress={() => {
                            setCity(s);
                            setCitySuggestions([]);
                          }}
                          style={[styles.suggestionItem, { borderBottomColor: colors.borderVariant }]}
                        >
                          <Text style={{ color: colors.foreground, fontFamily: appFontFamily }}>{s}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                <View style={{ zIndex: 5 }}>
                  <KineticInput
                    label="State"
                    placeholder="Start typing your state"
                    value={state}
                    onChangeText={handleStateChange}
                    autoCapitalize="words"
                    leftIcon="map-outline"
                    style={{ marginBottom: 0 }}
                  />
                  {stateSuggestions.length > 0 && (
                    <View
                      style={[
                        styles.suggestions,
                        kineticShadows.md,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                      ]}
                    >
                      {stateSuggestions.map((s) => (
                        <TouchableOpacity
                          key={s}
                          onPress={() => {
                            setState(s);
                            setStateSuggestions([]);
                          }}
                          style={[styles.suggestionItem, { borderBottomColor: colors.borderVariant }]}
                        >
                          <Text style={{ color: colors.foreground, fontFamily: appFontFamily }}>{s}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            ) : (
              <View style={styles.detailList}>
                <InfoRow
                  icon="home-outline"
                  label="Full address"
                  value={formattedAddress || "Not provided yet"}
                  colors={colors}
                  scaleFont={scaleFont}
                />
                <InfoRow
                  icon="business-outline"
                  label="City"
                  value={city || "Not set"}
                  colors={colors}
                  scaleFont={scaleFont}
                />
                <InfoRow
                  icon="map-outline"
                  label="State"
                  value={state || "Not set"}
                  colors={colors}
                  scaleFont={scaleFont}
                />
              </View>
            )}
          </KineticCard>
        </View>

        {/* Government ID & Verification Card */}
        <KineticCard style={styles.card}>
          <View style={styles.cardHeaderBetween}>
            <View style={styles.cardHeaderRow}>
              <View style={[styles.cardIconWrap, { backgroundColor: colors.infoContainer }]}>
                <Ionicons name="shield-checkmark" size={18} color={colors.info} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(18) }]}>
                Government ID & Verification
              </Text>
            </View>

            <View style={[styles.pill, { backgroundColor: statusMeta.bg }]}>
              <Ionicons name={statusMeta.icon} size={14} color={statusMeta.text} />
              <Text style={[styles.pillText, { color: statusMeta.text }]}>{statusMeta.label}</Text>
            </View>
          </View>

            <Text style={[styles.helperCopy, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
            {user.role === "volunteer"
              ? "ID verification helps seniors and NGOs trust every volunteer visit. (Max 200 KB • JPG, PNG, WebP)"
              : "Upload a valid photo ID so administrators can verify your account. (Max 200 KB • JPG, PNG, WebP)"}
          </Text>

          {rawStatus === "rejected" && user?.verification?.rejectionReason ? (
            <View
              style={[
                styles.rejectionBox,
                { backgroundColor: colors.errorContainer, borderColor: colors.error },
              ]}
            >
              <Ionicons name="alert-circle" size={18} color={colors.error} />
              <Text style={[styles.rejectionText, { color: colors.error, fontSize: scaleFont(14) }]}>
                {user.verification.rejectionReason}
              </Text>
            </View>
          ) : null}

          {idImage || user?.verification?.idFrontUrl ? (
            <View
              style={[
                styles.idPreviewFrame,
                { backgroundColor: colors.background, borderColor: colors.borderVariant },
              ]}
            >
              <Image
                source={{ uri: idImage || user.verification.idFrontUrl }}
                style={styles.idPreviewImage}
                resizeMode="contain"
              />
            </View>
          ) : (
            <View
              style={[
                styles.idEmptyBox,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}
            >
              <Ionicons name="card-outline" size={32} color={colors.mutedForeground} />
              <Text style={[styles.idEmptyText, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                No ID document uploaded yet
              </Text>
            </View>
          )}

          {isEditing && (
            <KineticButton
              title={idImage || user?.verification?.idFrontUrl ? "Change ID Document" : "Upload ID Document"}
              onPress={pickImage}
              variant="outlined"
              size="small"
              icon={<Ionicons name="cloud-upload-outline" size={18} color={colors.accent} />}
              style={{ marginTop: 14, alignSelf: isMobile ? "stretch" : "flex-start" }}
            />
          )}
        </KineticCard>

        {/* Save / Cancel Bar when Editing */}
        {isEditing && (
          <View style={[styles.saveBar, isMobile && styles.saveBarMobile]}>
            <KineticButton
              title="Cancel"
              variant="outlined"
              onPress={cancelEdit}
              disabled={uploading}
              style={isMobile ? { width: "100%" } : styles.actionBtnFixed}
            />
            {uploading ? (
              <View
                style={[
                  styles.savingBtn,
                  { backgroundColor: colors.accent },
                  isMobile && { width: "100%" },
                ]}
              >
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.savingBtnText}>Saving...</Text>
              </View>
            ) : (
              <KineticButton
                title="Save Changes"
                variant="filled"
                onPress={saveProfile}
                icon={<Ionicons name="checkmark" size={18} color="#FFFFFF" />}
                style={isMobile ? { width: "100%" } : styles.actionBtnFixed}
              />
            )}
          </View>
        )}

        {/* Quick Account Preferences Card */}
        <KineticCard style={[styles.card, { marginTop: 4 }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(17), marginBottom: 14 }]}>
            Preferences & Account
          </Text>
          <View style={[styles.prefActions, isMobile && styles.gridCol]}>
            <KineticButton
              title="Text Size & Contrast"
              variant="tonal"
              size="small"
              icon={<Ionicons name="accessibility-outline" size={18} color={colors.accentForegroundContainer} />}
              onPress={openAccessibilityModal}
              style={isMobile ? { width: "100%" } : undefined}
            />
            <KineticButton
              title="Sign Out"
              variant="outlined"
              size="small"
              icon={<Ionicons name="log-out-outline" size={18} color={colors.error} />}
              onPress={logout}
              style={[
                { borderColor: colors.error },
                isMobile && { width: "100%" },
              ]}
              textStyle={{ color: colors.error }}
            />
          </View>
        </KineticCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const InfoRow = ({ icon, label, value, colors, scaleFont }) => (
  <View style={[styles.infoRow, { borderBottomColor: colors.borderVariant }]}>
    <View style={[styles.infoIcon, { backgroundColor: colors.backgroundContainerLow }]}>
      <Ionicons name={icon} size={17} color={colors.mutedForeground} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground, fontSize: scaleFont(13) }]}>
        {label}
      </Text>
      <Text style={[styles.infoValue, { color: colors.foreground, fontSize: scaleFont(15) }]}>
        {value}
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    padding: 28,
    maxWidth: 920,
    width: "100%",
    alignSelf: "center",
    paddingBottom: 48,
  },
  scrollContentMobile: {
    padding: 16,
    paddingBottom: 32,
  },
  pageHeader: { marginBottom: 20 },
  pageTitle: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 4 },
  pageSubtitle: { fontFamily: appFontFamily, lineHeight: 22 },

  heroCard: { padding: 24, marginBottom: 18 },
  heroRow: { flexDirection: "row", alignItems: "center", gap: 20 },
  heroRowMobile: { flexDirection: "column", alignItems: "center" },
  avatarWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  avatarImage: { width: "100%", height: "100%", borderRadius: 44 },
  avatarInitial: { fontFamily: displayFontFamily, fontSize: 34, fontWeight: "800" },
  cameraBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  heroInfo: { flex: 1, gap: 4 },
  userName: { fontFamily: displayFontFamily, fontWeight: "800" },
  userEmail: { fontFamily: appFontFamily },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: kineticRadii.full,
  },
  pillText: { fontFamily: appFontFamily, fontSize: 13, fontWeight: "700" },
  editBtn: { minWidth: 140 },

  gridRow: { flexDirection: "row", gap: 18, marginBottom: 18 },
  gridCol: { flexDirection: "column" },
  card: { padding: 22, marginBottom: 18 },
  cardHeaderRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 },
  cardHeaderBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 8,
  },
  cardIconWrap: {
    width: 34,
    height: 34,
    borderRadius: kineticRadii.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: { fontFamily: displayFontFamily, fontWeight: "700" },

  detailList: { gap: 12 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: kineticRadii.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  infoLabel: { fontFamily: appFontFamily, fontWeight: "600", marginBottom: 2 },
  infoValue: { fontFamily: appFontFamily, fontWeight: "600" },

  helperCopy: { fontFamily: appFontFamily, lineHeight: 21, marginBottom: 14 },
  rejectionBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    marginBottom: 14,
  },
  rejectionText: { fontFamily: appFontFamily, fontWeight: "600", flex: 1 },
  idPreviewFrame: {
    width: "100%",
    height: 220,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    padding: 8,
    overflow: "hidden",
  },
  idPreviewImage: { width: "100%", height: "100%", borderRadius: kineticRadii.sm },
  idEmptyBox: {
    height: 140,
    borderRadius: kineticRadii.md,
    borderWidth: 1.5,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  idEmptyText: { fontFamily: appFontFamily, fontWeight: "600" },

  saveBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginBottom: 18,
  },
  saveBarMobile: {
    flexDirection: "column-reverse",
  },
  actionBtnFixed: { minWidth: 150 },
  savingBtn: {
    minWidth: 150,
    minHeight: 50,
    borderRadius: kineticRadii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 24,
  },
  savingBtnText: { fontFamily: appFontFamily, color: "#FFFFFF", fontSize: 16, fontWeight: "700" },

  prefActions: { flexDirection: "row", gap: 12, flexWrap: "wrap" },

  suggestions: {
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    marginTop: -12,
    marginBottom: 14,
    maxHeight: 150,
    overflow: "hidden",
  },
  suggestionItem: { padding: 12, borderBottomWidth: 1 },
});
