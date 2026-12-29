import React, { useState, useCallback, useContext } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Pressable,
  Modal,
  Platform,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import useResponsive from "../hooks/useResponsive";
import KineticCard from "../components/KineticCard";
import KineticButton from "../components/KineticButton";
import KineticInput from "../components/KineticInput";
import CommunityPostCard from "../components/CommunityPostCard";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
  kineticShadows,
} from "../theme/kineticTokens";

const POST_TYPES = [
  { key: "post", label: "Update / Post", icon: "document-text-outline" },
  { key: "announcement", label: "Announcement", icon: "megaphone-outline" },
  { key: "event", label: "Event", icon: "calendar-outline" },
];

export default function GroupDetailScreen({ route, navigation }) {
  const { groupId } = route.params;
  const { user } = useContext(AuthContext);
  const { colors, scaleFont } = useAccessibility();
  const { isMobile } = useResponsive();

  const [group, setGroup] = useState(null);
  const [posts, setPosts] = useState([]);
  const [typeFilter, setTypeFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Create Post Modal (Owner NGO)
  const [postModalVisible, setPostModalVisible] = useState(false);
  const [postType, setPostType] = useState("post");
  const [postTitle, setPostTitle] = useState("");
  const [postBody, setPostBody] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [postImage, setPostImage] = useState(null);
  const [publishing, setPublishing] = useState(false);

  const MAX_POST_BYTES = 200 * 1024;

  const pickPostImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      const msg = "Please allow photo library access to attach a photo.";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Permission Required", msg);
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.6,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    let bytes = asset?.fileSize || 0;
    if (!bytes && Platform.OS === "web" && asset?.uri) {
      try {
        const res = await fetch(asset.uri);
        const blob = await res.blob();
        bytes = blob.size;
      } catch {
        // Fallback to backend check
      }
    }
    if (bytes > MAX_POST_BYTES) {
      const msg = `Post photo must be 200 KB or smaller. Selected photo is ${Math.round(bytes / 1024)} KB.`;
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Image Too Large", msg);
      return;
    }
    setPostImage(asset.uri);
  };

  const uploadPostImage = async (uri) => {
    const data = new FormData();
    if (Platform.OS === "web") {
      const res = await fetch(uri);
      const blob = await res.blob();
      data.append("file", blob, "post.jpg");
    } else {
      data.append("file", { uri, type: "image/jpeg", name: "post.jpg" });
    }
    const res = await api.post("/upload/post-image", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data?.url || "";
  };

  const fetchGroup = useCallback(
    async (isRefresh = false) => {
      try {
        if (!isRefresh) setLoading(true);
        const res = await api.get(`/community/groups/${groupId}`, {
          params: { type: typeFilter },
        });
        setGroup(res.data.group);
        setPosts(res.data.posts || []);
      } catch (err) {
        console.error("GROUP DETAIL ERROR:", err.response?.data || err.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [groupId, typeFilter]
  );

  useFocusEffect(
    useCallback(() => {
      fetchGroup();
    }, [fetchGroup])
  );

  const handleToggleJoin = async () => {
    if (!group) return;
    try {
      const endpoint = group.isJoined
        ? `/community/groups/${group._id}/leave`
        : `/community/groups/${group._id}/join`;
      const res = await api.post(endpoint);
      setGroup((prev) => ({
        ...prev,
        isJoined: res.data.isJoined,
        memberCount: res.data.memberCount,
      }));
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update membership";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
    }
  };

  const handlePublishPost = async () => {
    if (!postTitle.trim() || !postBody.trim()) {
      const msg = "Please enter a title and message.";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Missing fields", msg);
      return;
    }
    if (postType === "event" && (!eventDate.trim() || !eventLocation.trim())) {
      const msg = "Please enter the event date (YYYY-MM-DD) and location.";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Missing event details", msg);
      return;
    }

    try {
      setPublishing(true);
      let imageUrl = "";
      if (postImage) {
        imageUrl = await uploadPostImage(postImage);
      }

      await api.post(`/community/groups/${groupId}/posts`, {
        type: postType,
        title: postTitle.trim(),
        body: postBody.trim(),
        imageUrl,
        eventDate: postType === "event" ? eventDate.trim() : undefined,
        eventLocation: postType === "event" ? eventLocation.trim() : undefined,
      });
      setPostModalVisible(false);
      setPostTitle("");
      setPostBody("");
      setPostImage(null);
      setEventDate("");
      setEventLocation("");
      fetchGroup(true);
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to publish post";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
    } finally {
      setPublishing(false);
    }
  };

  const handleToggleLike = async (postId) => {
    try {
      const res = await api.post(`/community/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, isLiked: res.data.isLiked, likeCount: res.data.likeCount }
            : p
        )
      );
    } catch (err) {
      console.error("LIKE ERROR:", err);
    }
  };

  const handleAddComment = async (postId, text) => {
    const res = await api.post(`/community/posts/${postId}/comments`, { text });
    setPosts((prev) =>
      prev.map((p) =>
        p._id === postId
          ? { ...p, comments: res.data.comments, commentCount: res.data.commentCount }
          : p
      )
    );
  };

  const handleDeletePost = async (postId) => {
    const ok =
      Platform.OS === "web"
        ? window.confirm("Delete this post?")
        : true;
    if (!ok) return;
    try {
      await api.delete(`/community/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch (err) {
      console.error("DELETE POST ERROR:", err);
    }
  };

  const handleDeleteGroup = async () => {
    const ok =
      Platform.OS === "web"
        ? window.confirm("Delete this entire group and all its posts? This cannot be undone.")
        : true;
    if (!ok) return;
    try {
      await api.delete(`/community/groups/${groupId}`);
      navigation.goBack();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete group";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
    }
  };

  if (loading && !group) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  if (!group) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground, fontFamily: appFontFamily }}>
          Group not found.
        </Text>
        <KineticButton
          title="Back to Community"
          onPress={() => navigation.goBack()}
          style={{ marginTop: 14 }}
        />
      </SafeAreaView>
    );
  }

  const accent = group.bannerColor || colors.accent;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, isMobile && styles.contentMobile]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchGroup(true);
            }}
            tintColor={colors.accent}
          />
        }
      >
        {/* Back Link */}
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          style={[styles.backLink, Platform.OS === "web" ? { cursor: "pointer" } : null]}
        >
          <Ionicons name="arrow-back" size={18} color={colors.accent} />
          <Text style={[styles.backText, { color: colors.accent, fontSize: scaleFont(15) }]}>
            Back to Community
          </Text>
        </Pressable>

        {/* Reddit-style Group Banner Card */}
        <KineticCard style={styles.bannerCard}>
          <View style={[styles.bannerStripe, { backgroundColor: accent }]} />
          <View style={styles.bannerBody}>
            <View style={[styles.bannerTopRow, isMobile && styles.headerCol]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.slugText, { color: accent, fontSize: scaleFont(14) }]}>
                  g/{group.slug}
                </Text>
                <Text style={[styles.groupTitle, { color: colors.foreground, fontSize: scaleFont(26) }]}>
                  {group.name}
                </Text>
                {group.ngo?.name ? (
                  <Text style={[styles.hostedBy, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
                    Hosted by {group.ngo.name}
                    {group.city ? ` • ${group.city}` : ""}
                  </Text>
                ) : null}
              </View>

              <View style={styles.bannerActions}>
                {group.isOwner ? (
                  <>
                    <KineticButton
                      title="New Post"
                      variant="filled"
                      size="small"
                      icon={<Ionicons name="add" size={18} color="#FFFFFF" />}
                      onPress={() => setPostModalVisible(true)}
                    />
                    <Pressable
                      onPress={handleDeleteGroup}
                      accessibilityRole="button"
                      accessibilityLabel="Delete group"
                      style={[
                        styles.trashBtn,
                        { backgroundColor: colors.errorContainer },
                      ]}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.error} />
                    </Pressable>
                  </>
                ) : (
                  <KineticButton
                    title={group.isJoined ? "Joined" : "Join Group"}
                    variant={group.isJoined ? "tonal" : "filled"}
                    size="small"
                    icon={
                      <Ionicons
                        name={group.isJoined ? "checkmark" : "add"}
                        size={18}
                        color={group.isJoined ? colors.accentForegroundContainer : "#FFFFFF"}
                      />
                    }
                    onPress={handleToggleJoin}
                  />
                )}
              </View>
            </View>

            <Text style={[styles.description, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              {group.description}
            </Text>

            <View style={styles.statsRow}>
              <View style={styles.statPill}>
                <Ionicons name="people-outline" size={16} color={colors.foreground} />
                <Text style={[styles.statText, { color: colors.foreground }]}>
                  {group.memberCount} member{group.memberCount !== 1 ? "s" : ""}
                </Text>
              </View>
              <View style={styles.statPill}>
                <Ionicons name="document-text-outline" size={16} color={colors.foreground} />
                <Text style={[styles.statText, { color: colors.foreground }]}>
                  {group.postCount} post{group.postCount !== 1 ? "s" : ""}
                </Text>
              </View>
              <View style={[styles.catBadge, { backgroundColor: colors.backgroundContainerLow }]}>
                <Text style={[styles.catText, { color: colors.mutedForeground }]}>
                  {group.category.charAt(0).toUpperCase() + group.category.slice(1)}
                </Text>
              </View>
            </View>
          </View>
        </KineticCard>

        {/* Sub-tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {[
            { key: "all", label: "All" },
            { key: "event", label: "Events" },
            { key: "announcement", label: "Announcements" },
            { key: "post", label: "Posts" },
          ].map((f) => {
            const active = typeFilter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setTypeFilter(f.key)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.accentContainer : colors.surface,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    {
                      color: active ? colors.accentForegroundContainer : colors.mutedForeground,
                      fontSize: scaleFont(14),
                    },
                  ]}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Posts Feed */}
        {posts.length > 0 ? (
          posts.map((post) => (
            <CommunityPostCard
              key={post._id}
              post={post}
              showGroupBadge={false}
              onToggleLike={handleToggleLike}
              onAddComment={handleAddComment}
              onDeletePost={group.isOwner ? handleDeletePost : undefined}
            />
          ))
        ) : (
          <KineticCard variant="filled" style={styles.emptyCard}>
            <Ionicons name="chatbox-ellipses-outline" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontSize: scaleFont(19) }]}>
              No posts yet in g/{group.slug}
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              {group.isOwner
                ? "Share your first update, announcement, or upcoming community event."
                : "Updates and events from this NGO will appear here."}
            </Text>
            {group.isOwner && (
              <KineticButton
                title="Create First Post"
                onPress={() => setPostModalVisible(true)}
                style={{ marginTop: 8 }}
              />
            )}
          </KineticCard>
        )}
      </ScrollView>

      {/* New Post / Event Modal (Owner NGO) */}
      <Modal
        visible={postModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPostModalVisible(false)}
      >
        <Pressable
          style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setPostModalVisible(false)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              kineticShadows.lg,
              { backgroundColor: colors.surface, borderColor: colors.borderVariant },
            ]}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.foreground, fontSize: scaleFont(21) }]}>
                  Publish to g/{group.slug}
                </Text>
                <Pressable onPress={() => setPostModalVisible(false)}>
                  <Ionicons name="close" size={24} color={colors.mutedForeground} />
                </Pressable>
              </View>

              <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Post type</Text>
              <View style={styles.typeRow}>
                {POST_TYPES.map((t) => {
                  const active = postType === t.key;
                  return (
                    <Pressable
                      key={t.key}
                      onPress={() => setPostType(t.key)}
                      style={[
                        styles.typeChip,
                        {
                          backgroundColor: active ? colors.accentContainer : colors.background,
                          borderColor: active ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name={t.icon}
                        size={16}
                        color={active ? colors.accentForegroundContainer : colors.mutedForeground}
                      />
                      <Text
                        style={{
                          fontFamily: appFontFamily,
                          fontWeight: "700",
                          fontSize: 13,
                          color: active ? colors.accentForegroundContainer : colors.mutedForeground,
                        }}
                      >
                        {t.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <KineticInput
                label="Title"
                placeholder={
                  postType === "event"
                    ? "e.g. Sunday Health Checkup Camp"
                    : "Write a clear headline..."
                }
                value={postTitle}
                onChangeText={setPostTitle}
                autoCapitalize="sentences"
              />

              <KineticInput
                label="Details"
                placeholder="Share helpful details for seniors and volunteers..."
                value={postBody}
                onChangeText={setPostBody}
                multiline
                numberOfLines={4}
                autoCapitalize="sentences"
              />

              {postType === "event" && (
                <>
                  <KineticInput
                    label="Event date (YYYY-MM-DD)"
                    placeholder="2026-12-28"
                    value={eventDate}
                    onChangeText={setEventDate}
                    leftIcon="calendar-outline"
                    helperText="This event will also be posted to the main Community Events list."
                  />
                  <KineticInput
                    label="Event location"
                    placeholder="Community hall, street, or city"
                    value={eventLocation}
                    onChangeText={setEventLocation}
                    autoCapitalize="words"
                    leftIcon="location-outline"
                  />
                </>
              )}

              {/* Optional Post Image (max 200 KB) */}
              <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
                Photo (optional • Max 200 KB)
              </Text>
              {postImage ? (
                <View style={styles.postPreviewWrap}>
                  <Image
                    source={{ uri: postImage }}
                    style={[styles.postPreviewImg, { borderColor: colors.borderVariant }]}
                    resizeMode="contain"
                  />
                  <Pressable
                    onPress={() => setPostImage(null)}
                    style={[styles.removeImgBtn, { backgroundColor: colors.errorContainer }]}
                  >
                    <Ionicons name="close" size={16} color={colors.error} />
                  </Pressable>
                </View>
              ) : (
                <KineticButton
                  title="Attach Photo (Max 200 KB)"
                  variant="outlined"
                  size="small"
                  icon={<Ionicons name="image-outline" size={18} color={colors.accent} />}
                  onPress={pickPostImage}
                  style={{ marginBottom: 14, alignSelf: "flex-start" }}
                />
              )}

              <View style={styles.modalActions}>
                <KineticButton
                  title="Cancel"
                  variant="outlined"
                  onPress={() => setPostModalVisible(false)}
                  style={{ flex: 1 }}
                />
                <KineticButton
                  title={publishing ? "Publishing..." : "Publish"}
                  variant="filled"
                  onPress={handlePublishPost}
                  disabled={publishing}
                  style={{ flex: 1.5 }}
                />
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  content: { padding: 28, maxWidth: 900, width: "100%", alignSelf: "center", paddingBottom: 48 },
  contentMobile: { padding: 16, paddingBottom: 32 },

  backLink: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 14, alignSelf: "flex-start" },
  backText: { fontFamily: appFontFamily, fontWeight: "700" },

  bannerCard: { padding: 0, overflow: "hidden", marginBottom: 18 },
  bannerStripe: { height: 14, width: "100%" },
  bannerBody: { padding: 22 },
  bannerTopRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 14, marginBottom: 12 },
  headerCol: { flexDirection: "column", alignItems: "stretch" },
  slugText: { fontFamily: appFontFamily, fontWeight: "700", marginBottom: 2 },
  groupTitle: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 2 },
  hostedBy: { fontFamily: appFontFamily },
  bannerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  trashBtn: { width: 42, height: 42, borderRadius: kineticRadii.md, alignItems: "center", justifyContent: "center" },
  description: { fontFamily: appFontFamily, lineHeight: 23, marginBottom: 14 },
  statsRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 14 },
  statPill: { flexDirection: "row", alignItems: "center", gap: 5 },
  statText: { fontFamily: appFontFamily, fontWeight: "600", fontSize: 14 },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: kineticRadii.full },
  catText: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "700" },

  filterRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: kineticRadii.full, borderWidth: 1.5 },
  filterText: { fontFamily: appFontFamily, fontWeight: "700" },

  emptyCard: { alignItems: "center", padding: 36, gap: 10 },
  emptyTitle: { fontFamily: displayFontFamily, fontWeight: "700", textAlign: "center" },
  emptyText: { fontFamily: appFontFamily, textAlign: "center", lineHeight: 22, maxWidth: 420 },

  modalBackdrop: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  modalCard: { width: "100%", maxWidth: 540, maxHeight: "90%", borderRadius: kineticRadii.xl, borderWidth: 1, padding: 24 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  modalTitle: { fontFamily: displayFontFamily, fontWeight: "800" },
  fieldLabel: { fontFamily: appFontFamily, fontWeight: "700", marginBottom: 8 },
  typeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  typeChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 9, borderRadius: kineticRadii.md, borderWidth: 1.5 },
  postPreviewWrap: { position: "relative", marginBottom: 14 },
  postPreviewImg: { width: "100%", height: 180, borderRadius: kineticRadii.md, borderWidth: 1 },
  removeImgBtn: { position: "absolute", top: 8, right: 8, width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  modalActions: { flexDirection: "row", gap: 12, marginTop: 6 },
});

