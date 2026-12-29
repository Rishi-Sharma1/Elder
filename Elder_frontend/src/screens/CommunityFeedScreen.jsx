import React, { useContext, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Pressable,
  Modal,
  TextInput,
  Platform,
  Alert,
} from "react-native";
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

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "healthcare", label: "Healthcare" },
  { key: "wellness", label: "Wellness" },
  { key: "companionship", label: "Companionship" },
  { key: "events", label: "Events" },
  { key: "groceries", label: "Groceries" },
  { key: "general", label: "General" },
];

const BANNER_COLORS = ["#0F766E", "#1D4ED8", "#B45309", "#15803D", "#7C3AED", "#BE123C"];

export default function CommunityFeedScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const { colors, scaleFont } = useAccessibility();
  const { isMobile } = useResponsive();
  const isNGO = user?.role === "ngo";

  const [activeTab, setActiveTab] = useState("feed"); // 'feed' | 'discover'
  const [postFilter, setPostFilter] = useState("all"); // 'all' | 'event' | 'announcement' | 'post'
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [posts, setPosts] = useState([]);
  const [hasJoinedGroups, setHasJoinedGroups] = useState(true);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Create Group modal (NGO only)
  const [createVisible, setCreateVisible] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [groupCategory, setGroupCategory] = useState("healthcare");
  const [groupCity, setGroupCity] = useState("");
  const [bannerColor, setBannerColor] = useState(BANNER_COLORS[0]);
  const [creating, setCreating] = useState(false);

  const fetchData = useCallback(
    async (isRefresh = false) => {
      try {
        if (!isRefresh) setLoading(true);
        const [feedRes, groupsRes] = await Promise.all([
          api.get("/community/feed", {
            params: {
              scope: "joined",
              type: postFilter,
            },
          }),
          api.get("/community/groups", {
            params: {
              q: searchQuery.trim() || undefined,
              category: categoryFilter,
            },
          }),
        ]);

        setPosts(feedRes.data?.posts || []);
        setHasJoinedGroups(Boolean(feedRes.data?.hasJoinedGroups));
        setGroups(groupsRes.data || []);
      } catch (err) {
        console.error("COMMUNITY FETCH ERROR:", err.response?.data || err.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [postFilter, categoryFilter, searchQuery]
  );

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const handleToggleJoin = async (group) => {
    try {
      const endpoint = group.isJoined
        ? `/community/groups/${group._id}/leave`
        : `/community/groups/${group._id}/join`;
      const res = await api.post(endpoint);
      setGroups((prev) =>
        prev.map((g) =>
          g._id === group._id
            ? { ...g, isJoined: res.data.isJoined, memberCount: res.data.memberCount }
            : g
        )
      );
      // Refresh feed silently so newly joined group posts appear
      fetchData(true);
    } catch (err) {
      const msg = err.response?.data?.message || "Could not update membership";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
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
    const confirmed =
      Platform.OS === "web"
        ? window.confirm("Delete this post?")
        : true;
    if (!confirmed) return;
    try {
      await api.delete(`/community/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch (err) {
      console.error("DELETE POST ERROR:", err);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || !groupDesc.trim()) {
      const msg = "Please enter a group name and description.";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Missing fields", msg);
      return;
    }

    try {
      setCreating(true);
      const res = await api.post("/community/groups", {
        name: groupName.trim(),
        description: groupDesc.trim(),
        category: groupCategory,
        city: groupCity.trim(),
        bannerColor,
      });
      setCreateVisible(false);
      setGroupName("");
      setGroupDesc("");
      setGroupCity("");
      navigation.navigate("GroupDetailScreen", { groupId: res.data._id });
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create group";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
    } finally {
      setCreating(false);
    }
  };

  const openGroup = (groupId) => {
    navigation.navigate("GroupDetailScreen", { groupId });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, isMobile && styles.contentMobile]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchData(true);
            }}
            tintColor={colors.accent}
          />
        }
      >
        {/* Header */}
        <View style={[styles.headerRow, isMobile && styles.headerCol]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heading, { color: colors.foreground, fontSize: scaleFont(28) }]}>
              Community
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
              {isNGO
                ? "Create your own NGO groups and share posts, announcements, and events."
                : "Join NGO groups to see updates, health tips, and local events."}
            </Text>
          </View>

          {isNGO && (
            <KineticButton
              title="Create Group"
              variant="filled"
              size="small"
              icon={<Ionicons name="add-circle" size={18} color="#FFFFFF" />}
              onPress={() => setCreateVisible(true)}
              style={isMobile ? { width: "100%" } : undefined}
            />
          )}
        </View>

        {/* Primary Tabs: My Feed | Discover Groups */}
        <View
          style={[
            styles.tabsBar,
            { backgroundColor: colors.backgroundContainerLow, borderColor: colors.borderVariant },
          ]}
        >
          {[
            { key: "feed", label: "My Feed", icon: "newspaper-outline" },
            { key: "discover", label: `Discover Groups (${groups.length})`, icon: "compass-outline" },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                accessibilityRole="button"
                style={[
                  styles.tabBtn,
                  active && { backgroundColor: colors.surface },
                  active && kineticShadows.sm,
                  Platform.OS === "web" ? { cursor: "pointer" } : null,
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={18}
                  color={active ? colors.accent : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.tabText,
                    {
                      color: active ? colors.foreground : colors.mutedForeground,
                      fontSize: scaleFont(15),
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {activeTab === "feed" ? (
          <>
            {/* Post Type Filters */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {[
                { key: "all", label: "All Updates" },
                { key: "event", label: "Events" },
                { key: "announcement", label: "Announcements" },
                { key: "post", label: "Posts" },
              ].map((f) => {
                const active = postFilter === f.key;
                return (
                  <Pressable
                    key={f.key}
                    onPress={() => setPostFilter(f.key)}
                    accessibilityRole="button"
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

            {loading ? (
              <View style={styles.loadingWrap}>
                <ActivityIndicator size="large" color={colors.accent} />
              </View>
            ) : posts.length > 0 ? (
              posts.map((post) => (
                <CommunityPostCard
                  key={post._id}
                  post={post}
                  onPressGroup={openGroup}
                  onToggleLike={handleToggleLike}
                  onAddComment={handleAddComment}
                  onDeletePost={isNGO ? handleDeletePost : undefined}
                />
              ))
            ) : (
              <KineticCard variant="filled" style={styles.emptyCard}>
                <View style={[styles.emptyIconWrap, { backgroundColor: colors.accentContainer }]}>
                  <Ionicons name="people-outline" size={36} color={colors.accent} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.foreground, fontSize: scaleFont(20) }]}>
                  {hasJoinedGroups ? "No posts in this feed yet" : "Join your first NGO group"}
                </Text>
                <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                  {isNGO
                    ? "Create a group and share your first post or upcoming community event."
                    : hasJoinedGroups
                    ? "Check back soon or try another filter above."
                    : "Explore groups created by verified NGOs to see their posts, updates, and events here."}
                </Text>
                <KineticButton
                  title={isNGO ? "Create a Group" : "Discover Groups"}
                  onPress={() => (isNGO ? setCreateVisible(true) : setActiveTab("discover"))}
                  style={{ marginTop: 8 }}
                />
              </KineticCard>
            )}
          </>
        ) : (
          <>
            {/* Search Bar */}
            <View
              style={[
                styles.searchWrap,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons name="search-outline" size={20} color={colors.mutedForeground} />
              <TextInput
                style={[
                  styles.searchInput,
                  { color: colors.foreground, fontSize: scaleFont(15) },
                  Platform.OS === "web" && { outlineStyle: "none" },
                ]}
                placeholder="Search groups by name, topic, or city..."
                placeholderTextColor={colors.placeholder}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery ? (
                <Pressable onPress={() => setSearchQuery("")}>
                  <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
                </Pressable>
              ) : null}
            </View>

            {/* Category Filters */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {CATEGORIES.map((c) => {
                const active = categoryFilter === c.key;
                return (
                  <Pressable
                    key={c.key}
                    onPress={() => setCategoryFilter(c.key)}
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
                      {c.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {loading ? (
              <View style={styles.loadingWrap}>
                <ActivityIndicator size="large" color={colors.accent} />
              </View>
            ) : groups.length > 0 ? (
              <View style={styles.groupsList}>
                {groups.map((g) => (
                  <KineticCard
                    key={g._id}
                    style={[
                      styles.groupCard,
                      { borderLeftColor: g.bannerColor || colors.accent, borderLeftWidth: 5 },
                    ]}
                    onPress={() => openGroup(g._id)}
                  >
                    <View style={styles.groupTopRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.groupSlug, { color: g.bannerColor || colors.accent, fontSize: scaleFont(13) }]}>
                          g/{g.slug}
                        </Text>
                        <Text style={[styles.groupName, { color: colors.foreground, fontSize: scaleFont(19) }]}>
                          {g.name}
                        </Text>
                      </View>

                      {!g.isOwner ? (
                        <KineticButton
                          title={g.isJoined ? "Joined" : "Join"}
                          variant={g.isJoined ? "tonal" : "filled"}
                          size="small"
                          onPress={(e) => {
                            e?.stopPropagation?.();
                            handleToggleJoin(g);
                          }}
                        />
                      ) : (
                        <View style={[styles.ownerBadge, { backgroundColor: colors.infoContainer }]}>
                          <Text style={[styles.ownerBadgeText, { color: colors.infoForegroundContainer }]}>
                            Your Group
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text style={[styles.groupDesc, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                      {g.description}
                    </Text>

                    <View style={styles.groupMetaRow}>
                      <View style={styles.groupStat}>
                        <Ionicons name="people-outline" size={15} color={colors.mutedForeground} />
                        <Text style={[styles.groupStatText, { color: colors.mutedForeground }]}>
                          {g.memberCount} member{g.memberCount !== 1 ? "s" : ""}
                        </Text>
                      </View>
                      <View style={styles.groupStat}>
                        <Ionicons name="document-text-outline" size={15} color={colors.mutedForeground} />
                        <Text style={[styles.groupStatText, { color: colors.mutedForeground }]}>
                          {g.postCount} post{g.postCount !== 1 ? "s" : ""}
                        </Text>
                      </View>
                      {g.city ? (
                        <View style={styles.groupStat}>
                          <Ionicons name="location-outline" size={15} color={colors.mutedForeground} />
                          <Text style={[styles.groupStatText, { color: colors.mutedForeground }]}>
                            {g.city}
                          </Text>
                        </View>
                      ) : null}
                      {g.ngo?.name ? (
                        <Text style={[styles.groupStatText, { color: colors.accent, fontWeight: "600" }]}>
                          by {g.ngo.name}
                        </Text>
                      ) : null}
                    </View>
                  </KineticCard>
                ))}
              </View>
            ) : (
              <KineticCard variant="filled" style={styles.emptyCard}>
                <Ionicons name="compass-outline" size={40} color={colors.mutedForeground} />
                <Text style={[styles.emptyTitle, { color: colors.foreground, fontSize: scaleFont(19) }]}>
                  No groups found
                </Text>
                <Text style={[styles.emptyText, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                  {isNGO
                    ? "Be the first NGO to start a community group!"
                    : "Try clearing your search or category filter."}
                </Text>
              </KineticCard>
            )}
          </>
        )}
      </ScrollView>

      {/* Create Group Modal (NGO Only) */}
      <Modal
        visible={createVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateVisible(false)}
      >
        <Pressable
          style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setCreateVisible(false)}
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
                <Text style={[styles.modalTitle, { color: colors.foreground, fontSize: scaleFont(22) }]}>
                  Create Community Group
                </Text>
                <Pressable onPress={() => setCreateVisible(false)}>
                  <Ionicons name="close" size={24} color={colors.mutedForeground} />
                </Pressable>
              </View>

              <KineticInput
                label="Group name"
                placeholder="e.g. Bhopal Senior Wellness"
                value={groupName}
                onChangeText={setGroupName}
                autoCapitalize="words"
              />

              <KineticInput
                label="Description"
                placeholder="Tell elders and volunteers what your group shares..."
                value={groupDesc}
                onChangeText={setGroupDesc}
                multiline
                numberOfLines={3}
                autoCapitalize="sentences"
              />

              <KineticInput
                label="City (optional)"
                placeholder="e.g. Bhopal"
                value={groupCity}
                onChangeText={setGroupCity}
                autoCapitalize="words"
              />

              <Text style={[styles.fieldLabel, { color: colors.foreground, fontSize: scaleFont(14) }]}>
                Category
              </Text>
              <View style={styles.pickerWrap}>
                {CATEGORIES.filter((c) => c.key !== "all").map((c) => {
                  const active = groupCategory === c.key;
                  return (
                    <Pressable
                      key={c.key}
                      onPress={() => setGroupCategory(c.key)}
                      style={[
                        styles.filterChip,
                        {
                          backgroundColor: active ? colors.accentContainer : colors.background,
                          borderColor: active ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: appFontFamily,
                          fontWeight: "600",
                          fontSize: 13,
                          color: active ? colors.accentForegroundContainer : colors.mutedForeground,
                        }}
                      >
                        {c.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.fieldLabel, { color: colors.foreground, fontSize: scaleFont(14) }]}>
                Group accent color
              </Text>
              <View style={styles.colorRow}>
                {BANNER_COLORS.map((hex) => (
                  <Pressable
                    key={hex}
                    onPress={() => setBannerColor(hex)}
                    style={[
                      styles.colorSwatch,
                      { backgroundColor: hex },
                      bannerColor === hex && { borderColor: colors.foreground, borderWidth: 3 },
                    ]}
                  />
                ))}
              </View>

              <View style={styles.modalActions}>
                <KineticButton
                  title="Cancel"
                  variant="outlined"
                  onPress={() => setCreateVisible(false)}
                  style={{ flex: 1 }}
                />
                <KineticButton
                  title={creating ? "Creating..." : "Create Group"}
                  variant="filled"
                  onPress={handleCreateGroup}
                  disabled={creating}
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
  content: { padding: 28, maxWidth: 920, width: "100%", alignSelf: "center", paddingBottom: 48 },
  contentMobile: { padding: 16, paddingBottom: 32 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 20 },
  headerCol: { flexDirection: "column", alignItems: "stretch" },
  heading: { fontFamily: displayFontFamily, fontWeight: "800", marginBottom: 4 },
  subheading: { fontFamily: appFontFamily, lineHeight: 22 },

  tabsBar: {
    flexDirection: "row",
    padding: 5,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    gap: 6,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 11,
    borderRadius: kineticRadii.sm,
  },
  tabText: { fontFamily: appFontFamily, fontWeight: "700" },

  filterRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: kineticRadii.full,
    borderWidth: 1.5,
  },
  filterText: { fontFamily: appFontFamily, fontWeight: "700" },

  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: kineticRadii.md,
    borderWidth: 1.5,
    minHeight: 48,
    marginBottom: 14,
  },
  searchInput: { flex: 1, fontFamily: appFontFamily, paddingVertical: 10 },

  groupsList: { gap: 14 },
  groupCard: { padding: 20 },
  groupTopRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 8 },
  groupSlug: { fontFamily: appFontFamily, fontWeight: "700", marginBottom: 2 },
  groupName: { fontFamily: displayFontFamily, fontWeight: "800" },
  groupDesc: { fontFamily: appFontFamily, lineHeight: 22, marginBottom: 12 },
  groupMetaRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 14 },
  groupStat: { flexDirection: "row", alignItems: "center", gap: 5 },
  groupStatText: { fontFamily: appFontFamily, fontSize: 13 },
  ownerBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: kineticRadii.full },
  ownerBadgeText: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "700" },

  loadingWrap: { paddingVertical: 60, alignItems: "center" },
  emptyCard: { alignItems: "center", padding: 36, gap: 10, marginTop: 8 },
  emptyIconWrap: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontFamily: displayFontFamily, fontWeight: "700", textAlign: "center" },
  emptyText: { fontFamily: appFontFamily, textAlign: "center", lineHeight: 22, maxWidth: 440 },

  modalBackdrop: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  modalCard: { width: "100%", maxWidth: 520, maxHeight: "90%", borderRadius: kineticRadii.xl, borderWidth: 1, padding: 24 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  modalTitle: { fontFamily: displayFontFamily, fontWeight: "800" },
  fieldLabel: { fontFamily: appFontFamily, fontWeight: "700", marginBottom: 8 },
  pickerWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  colorRow: { flexDirection: "row", gap: 12, marginBottom: 22 },
  colorSwatch: { width: 34, height: 34, borderRadius: 17 },
  modalActions: { flexDirection: "row", gap: 12 },
});

