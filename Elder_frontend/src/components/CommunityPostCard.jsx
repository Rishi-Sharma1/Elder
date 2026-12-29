import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  TextInput,
  ActivityIndicator,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAccessibility } from "../context/AccessibilityContext";
import KineticCard from "./KineticCard";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
} from "../theme/kineticTokens";

function formatRelativeTime(dateStr) {
  if (!dateStr) return "";
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default function CommunityPostCard({
  post,
  onPressGroup,
  onToggleLike,
  onAddComment,
  onDeletePost,
  showGroupBadge = true,
}) {
  const { colors, scaleFont } = useAccessibility();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [sendingComment, setSendingComment] = useState(false);

  const typeMeta = (() => {
    if (post.type === "event") {
      return { label: "Event", icon: "calendar", bg: colors.secondaryContainer, text: colors.secondaryForegroundContainer, accent: colors.secondary };
    }
    if (post.type === "announcement") {
      return { label: "Announcement", icon: "megaphone", bg: colors.infoContainer, text: colors.infoForegroundContainer, accent: colors.info };
    }
    return { label: "Post", icon: "document-text", bg: colors.accentContainer, text: colors.accentForegroundContainer, accent: colors.accent };
  })();

  const handleSubmitComment = async () => {
    const trimmed = commentText.trim();
    if (!trimmed || sendingComment) return;
    try {
      setSendingComment(true);
      await onAddComment(post._id, trimmed);
      setCommentText("");
      setCommentsOpen(true);
    } finally {
      setSendingComment(false);
    }
  };

  return (
    <KineticCard style={styles.card}>
      {/* Top Meta Row (Reddit-style g/group-name • Author • Time) */}
      <View style={styles.metaRow}>
        <View style={styles.metaLeft}>
          {showGroupBadge && post.group && (
            <Pressable
              onPress={() => onPressGroup && onPressGroup(post.group._id)}
              accessibilityRole="button"
              style={[
                styles.groupChip,
                { backgroundColor: colors.backgroundContainerLow },
                Platform.OS === "web" ? { cursor: "pointer" } : null,
              ]}
            >
              <View
                style={[
                  styles.groupDot,
                  { backgroundColor: post.group.bannerColor || colors.accent },
                ]}
              />
              <Text style={[styles.groupSlug, { color: colors.foreground, fontSize: scaleFont(13) }]}>
                g/{post.group.slug || "group"}
              </Text>
            </Pressable>
          )}
          <Text style={[styles.metaAuthor, { color: colors.mutedForeground, fontSize: scaleFont(13) }]} numberOfLines={1}>
            Posted by {post.author?.name || "NGO"} • {formatRelativeTime(post.createdAt)}
          </Text>
        </View>

        <View style={[styles.typeBadge, { backgroundColor: typeMeta.bg }]}>
          <Ionicons name={typeMeta.icon} size={13} color={typeMeta.text} />
          <Text style={[styles.typeText, { color: typeMeta.text }]}>{typeMeta.label}</Text>
        </View>
      </View>

      {/* Post Title & Body */}
      <Text style={[styles.title, { color: colors.foreground, fontSize: scaleFont(19) }]}>
        {post.title}
      </Text>
      <Text style={[styles.body, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
        {post.body}
      </Text>

      {/* Optional Post Image */}
      {post.imageUrl ? (
        <View
          style={[
            styles.imageFrame,
            { backgroundColor: colors.background, borderColor: colors.borderVariant },
          ]}
        >
          <Image
            source={{ uri: post.imageUrl }}
            style={styles.postImage}
            resizeMode="contain"
          />
        </View>
      ) : null}

      {/* Optional Event Details Box */}
      {post.type === "event" && (post.eventDate || post.eventLocation) && (
        <View
          style={[
            styles.eventBox,
            {
              backgroundColor: colors.secondaryContainer,
              borderColor: colors.secondary,
            },
          ]}
        >
          {post.eventDate ? (
            <View style={styles.eventMetaItem}>
              <Ionicons name="calendar-outline" size={17} color={colors.secondary} />
              <Text style={[styles.eventMetaText, { color: colors.secondaryForegroundContainer, fontSize: scaleFont(14) }]}>
                {new Date(post.eventDate).toDateString()}
              </Text>
            </View>
          ) : null}
          {post.eventLocation ? (
            <View style={styles.eventMetaItem}>
              <Ionicons name="location-outline" size={17} color={colors.secondary} />
              <Text style={[styles.eventMetaText, { color: colors.secondaryForegroundContainer, fontSize: scaleFont(14) }]}>
                {post.eventLocation}
              </Text>
            </View>
          ) : null}
        </View>
      )}

      {/* Action Bar: Upvote, Comments, Delete */}
      <View style={[styles.actionBar, { borderTopColor: colors.borderVariant }]}>
        <View style={styles.actionLeft}>
          <Pressable
            onPress={() => onToggleLike(post._id)}
            accessibilityRole="button"
            accessibilityLabel={post.isLiked ? "Remove upvote" : "Upvote post"}
            style={[
              styles.actionPill,
              {
                backgroundColor: post.isLiked ? colors.accentContainer : colors.backgroundContainerLow,
                borderColor: post.isLiked ? colors.accent : "transparent",
                borderWidth: 1,
              },
              Platform.OS === "web" ? { cursor: "pointer" } : null,
            ]}
          >
            <Ionicons
              name={post.isLiked ? "arrow-up-circle" : "arrow-up-circle-outline"}
              size={19}
              color={post.isLiked ? colors.accent : colors.mutedForeground}
            />
            <Text
              style={[
                styles.actionText,
                {
                  color: post.isLiked ? colors.accentForegroundContainer : colors.foreground,
                  fontSize: scaleFont(14),
                },
              ]}
            >
              {post.likeCount || 0} Helpful
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setCommentsOpen((prev) => !prev)}
            accessibilityRole="button"
            style={[
              styles.actionPill,
              { backgroundColor: colors.backgroundContainerLow },
              Platform.OS === "web" ? { cursor: "pointer" } : null,
            ]}
          >
            <Ionicons
              name={commentsOpen ? "chatbubble" : "chatbubble-outline"}
              size={17}
              color={commentsOpen ? colors.accent : colors.mutedForeground}
            />
            <Text style={[styles.actionText, { color: colors.foreground, fontSize: scaleFont(14) }]}>
              {(() => {
                const count = post.commentCount || post.comments?.length || 0;
                return `${count} ${count === 1 ? "Comment" : "Comments"}`;
              })()}
            </Text>
          </Pressable>
        </View>

        {post.isOwner && onDeletePost && (
          <Pressable
            onPress={() => onDeletePost(post._id)}
            accessibilityRole="button"
            accessibilityLabel="Delete post"
            style={[styles.deleteBtn, Platform.OS === "web" ? { cursor: "pointer" } : null]}
          >
            <Ionicons name="trash-outline" size={18} color={colors.error} />
          </Pressable>
        )}
      </View>

      {/* Expandable Comments Thread */}
      {commentsOpen && (
        <View style={[styles.commentsSection, { borderTopColor: colors.borderVariant }]}>
          {(post.comments || []).length > 0 ? (
            post.comments.map((c, idx) => (
              <View
                key={c._id || idx}
                style={[styles.commentItem, { backgroundColor: colors.background }]}
              >
                <View style={styles.commentHeader}>
                  <Text style={[styles.commentAuthor, { color: colors.foreground, fontSize: scaleFont(13) }]}>
                    {c.author?.name || "Member"}
                  </Text>
                  {c.author?.role && (
                    <Text style={[styles.commentRole, { color: colors.accent, fontSize: scaleFont(11) }]}>
                      {c.author.role.toUpperCase()}
                    </Text>
                  )}
                  <Text style={[styles.commentTime, { color: colors.mutedForeground, fontSize: scaleFont(12) }]}>
                    • {formatRelativeTime(c.createdAt)}
                  </Text>
                </View>
                <Text style={[styles.commentText, { color: colors.foreground, fontSize: scaleFont(14) }]}>
                  {c.text}
                </Text>
              </View>
            ))
          ) : (
            <Text style={[styles.noComments, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
              No comments yet. Ask a question or share a kind note below!
            </Text>
          )}

          {/* Add Comment Input */}
          <View style={styles.commentComposer}>
            <TextInput
              style={[
                styles.commentInput,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.foreground,
                  fontSize: scaleFont(15),
                },
                Platform.OS === "web" && { outlineStyle: "none" },
              ]}
              placeholder="Write a comment or question..."
              placeholderTextColor={colors.placeholder}
              value={commentText}
              onChangeText={setCommentText}
              editable={!sendingComment}
            />
            <Pressable
              onPress={handleSubmitComment}
              disabled={!commentText.trim() || sendingComment}
              accessibilityRole="button"
              style={[
                styles.commentSendBtn,
                { backgroundColor: colors.accent },
                (!commentText.trim() || sendingComment) && { opacity: 0.45 },
              ]}
            >
              {sendingComment ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="send" size={16} color="#FFFFFF" />
              )}
            </Pressable>
          </View>
        </View>
      )}
    </KineticCard>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, marginBottom: 14 },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 10,
    flexWrap: "wrap",
  },
  metaLeft: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap", flex: 1 },
  groupChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: kineticRadii.full,
  },
  groupDot: { width: 9, height: 9, borderRadius: 5 },
  groupSlug: { fontFamily: displayFontFamily, fontWeight: "700" },
  metaAuthor: { fontFamily: appFontFamily },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: kineticRadii.full,
  },
  typeText: { fontFamily: appFontFamily, fontSize: 12, fontWeight: "700" },

  title: { fontFamily: displayFontFamily, fontWeight: "700", marginBottom: 6, lineHeight: 26 },
  body: { fontFamily: appFontFamily, lineHeight: 23, marginBottom: 12 },
  imageFrame: {
    width: "100%",
    height: 240,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 12,
  },
  postImage: { width: "100%", height: "100%" },

  eventBox: {
    borderRadius: kineticRadii.md,
    borderLeftWidth: 4,
    padding: 12,
    gap: 6,
    marginBottom: 14,
  },
  eventMetaItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  eventMetaText: { fontFamily: appFontFamily, fontWeight: "600", flex: 1 },

  actionBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 10,
  },
  actionLeft: { flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" },
  actionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: kineticRadii.full,
    minHeight: 38,
  },
  actionText: { fontFamily: appFontFamily, fontWeight: "700" },
  deleteBtn: { padding: 8 },

  commentsSection: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    gap: 10,
  },
  commentItem: {
    padding: 12,
    borderRadius: kineticRadii.md,
    gap: 4,
  },
  commentHeader: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  commentAuthor: { fontFamily: displayFontFamily, fontWeight: "700" },
  commentRole: { fontFamily: appFontFamily, fontWeight: "700" },
  commentTime: { fontFamily: appFontFamily },
  commentText: { fontFamily: appFontFamily, lineHeight: 21 },
  noComments: { fontFamily: appFontFamily, fontStyle: "italic" },

  commentComposer: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  commentInput: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: kineticRadii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    fontFamily: appFontFamily,
  },
  commentSendBtn: {
    width: 44,
    height: 44,
    borderRadius: kineticRadii.md,
    alignItems: "center",
    justifyContent: "center",
  },
});

