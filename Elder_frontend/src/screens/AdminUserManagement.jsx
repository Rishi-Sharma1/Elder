import { kineticColors, kineticTypography } from '../theme/kineticTokens';
import { useEffect, useState, useCallback, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  TextInput,
  RefreshControl,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import useResponsive from "../hooks/useResponsive";
import api from "../api";



export default function AdminUserManagement({ navigation }) {
  const { user: currentUser } = useContext(AuthContext);
  const responsive = useResponsive();

  const formatRole = (role) => {
    if (!role) return "—";
    if (role.toLowerCase() === "ngo") return "NGO";
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  const formatVerification = (status) => {
    if (!status || status === "not_uploaded" || status === "not_verified") return "Not Uploaded";
    if (status === "verified" || status === "approved") return "Verified";
    if (status === "pending") return "Pending";
    if (status === "rejected") return "Rejected";
    return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const fetchUsers = useCallback(async () => {
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error("FETCH USERS ERROR:", err.response?.data || err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchUsers();
    }, [fetchUsers])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  const handleToggleBlock = async (id, currentStatus) => {
    try {
      await api.post(`/admin/toggle-block/${id}`);
      fetchUsers();
    } catch (err) {
      console.error("TOGGLE BLOCK ERROR:", err.response?.data || err);
    }
  };

  const handleDelete = async (id, name) => {
    if (Platform.OS === "web") {
      if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    } else {
      Alert.alert("Confirm Delete", `Delete user "${name}"? This cannot be undone.`, [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => doDelete(id) },
      ]);
      return;
    }
    doDelete(id);
  };

  const doDelete = async (id) => {
    try {
      await api.delete(`/admin/delete/${id}`);
      fetchUsers();
    } catch (err) {
      console.error("DELETE USER ERROR:", err.response?.data || err);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      !search ||
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const roleCounts = {
    all: users.length,
    elder: users.filter((u) => u.role === "elder").length,
    volunteer: users.filter((u) => u.role === "volunteer").length,
    ngo: users.filter((u) => u.role === "ngo").length,
    admin: users.filter((u) => u.role === "admin").length,
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={kineticColors.accent} />
          <Text style={styles.loadingText}>Loading Users...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.layout}>

        <ScrollView
          style={styles.content}
          contentContainerStyle={[styles.contentContainer, { padding: responsive.contentPadding }]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={kineticColors.accent} />
          }
        >
          <Text style={styles.heading}>User Management</Text>
          <Text style={styles.subheading}>
            Manage all platform users • {users.length} total users
          </Text>

          {/* Search Bar */}
          <View style={styles.searchRow}>
            <View style={styles.searchInputWrapper}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search by name or email..."
                placeholderTextColor={kineticColors.mutedForeground}
                value={search}
                onChangeText={setSearch}
              />
            </View>
          </View>

          {/* Role Filter Tabs */}
          <View style={styles.filterRow}>
            {["all", "elder", "volunteer", "ngo", "admin"].map((role) => (
              <TouchableOpacity
                key={role}
                style={[
                  styles.filterTab,
                  roleFilter === role && styles.filterTabActive,
                ]}
                onPress={() => setRoleFilter(role)}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    roleFilter === role && styles.filterTabTextActive,
                  ]}
                >
                  {formatRole(role)} ({roleCounts[role]})
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Users Table */}
          <View style={styles.tableCard}>
            <View style={styles.tableHeader}>
              {["Name", "Email", "Role", "Status", "Verified", "Actions"].map((h, i) => (
                <Text
                  key={i}
                  style={[
                    styles.tableHeaderText,
                    i === 1 && { flex: 1.6, paddingRight: 12 },
                    i === 5 && { flex: 1.5 },
                  ]}
                >
                  {h}
                </Text>
              ))}
            </View>

            {filteredUsers.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>👤</Text>
                <Text style={styles.emptyText}>No users found</Text>
              </View>
            ) : (
              filteredUsers.map((u, i) => (
                <View key={u._id} style={[styles.tableRow, i % 2 === 0 && styles.tableRowAlt]}>
                  <View style={styles.cell}>
                    <Text style={styles.cellName}>{u.name || "—"}</Text>
                  </View>
                  <View style={[styles.cell, { flex: 1.6, paddingRight: 12 }]}>
                    <Text style={styles.cellText} numberOfLines={1}>{u.email || "—"}</Text>
                  </View>
                  <View style={styles.cell}>
                    <View style={[styles.roleBadge, { backgroundColor: getRoleColor(u.role) + "20" }]}>
                      <Text style={[styles.roleBadgeText, { color: getRoleColor(u.role) }]}>
                        {formatRole(u.role)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.cell}>
                    <View style={styles.statusCellContainer}>
                      <View
                        style={[
                          styles.statusDot,
                          { backgroundColor: u.approved ? kineticColors.foreground : kineticColors.error },
                        ]}
                      />
                      <Text
                        style={[
                          styles.cellText,
                          { color: u.approved ? kineticColors.foreground : kineticColors.error },
                        ]}
                      >
                        {u.approved ? "Active" : "Blocked"}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.cell}>
                    <Text
                      style={[
                        styles.cellText,
                        {
                          color:
                            u.verification?.status === "verified"
                              ? kineticColors.foreground
                              : u.verification?.status === "pending"
                              ? kineticColors.mutedForeground
                              : kineticColors.mutedForeground,
                        },
                      ]}
                    >
                      {formatVerification(u.verification?.status)}
                    </Text>
                  </View>
                  <View style={[styles.cell, { flex: 1.5 }]}>
                    {u._id === currentUser?._id ? (
                      <View style={[styles.roleBadge, { backgroundColor: kineticColors.accentContainer }]}>
                        <Text style={[styles.roleBadgeText, { color: kineticColors.accentForegroundContainer }]}>
                          You
                        </Text>
                      </View>
                    ) : (
                    <View style={styles.actionsRow}>
                      <TouchableOpacity
                        accessibilityRole="button"
                        style={[
                          styles.actionBtn,
                          {
                            backgroundColor: u.approved
                              ? `${kineticColors.mutedForeground}20`
                              : `${kineticColors.foreground}20`,
                          },
                        ]}
                        onPress={() => handleToggleBlock(u._id, u.approved)}
                      >
                        <Text
                          style={[
                            styles.actionBtnText,
                            { color: u.approved ? kineticColors.mutedForeground : kineticColors.foreground },
                          ]}
                        >
                          {u.approved ? "Block" : "Unblock"}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        accessibilityRole="button"
                        style={[styles.actionBtn, { backgroundColor: `${kineticColors.error}20` }]}
                        onPress={() => handleDelete(u._id, u.name)}
                      >
                        <Text style={[styles.actionBtnText, { color: kineticColors.error }]}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>

          <View style={{ height: responsive.showBottomBar ? 80 : 40 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function getRoleColor(role) {
  switch (role) {
    case "elder": return "#F59E0B";
    case "volunteer": return "#22C55E";
    case "ngo": return "#4799EB";
    case "admin": return "#EF4444";
    default: return "#94A3B8";
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: kineticColors.background },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16 },
  loadingText: { color: kineticColors.mutedForeground, fontSize: 16 },
  layout: { flex: 1 },
  content: { flex: 1 },
  contentContainer: {},
  heading: { fontSize: 28, fontWeight: "800", color: kineticColors.foreground, letterSpacing: -0.5 },
  subheading: { color: kineticColors.mutedForeground, marginBottom: 24, marginTop: 6, fontSize: 15 },

  // Search
  searchRow: { marginBottom: 16 },
  searchInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: kineticColors.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: kineticColors.border,
    paddingHorizontal: 16,
    gap: 10,
  },
  searchIcon: { fontSize: 16 },
  searchInput: {
    flex: 1,
    color: kineticColors.foreground,
    fontSize: 15,
    paddingVertical: 14,
    outlineStyle: "none",
  },

  // Filters
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
    flexWrap: "wrap",
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: kineticColors.surface,
    borderWidth: 1.5,
    borderColor: kineticColors.border,
  },
  filterTabActive: {
    backgroundColor: kineticColors.accentContainer,
    borderColor: kineticColors.accent,
  },
  filterTabText: { color: kineticColors.mutedForeground, fontSize: 14, fontWeight: "600" },
  filterTabTextActive: { color: kineticColors.accentForegroundContainer },

  // Table
  tableCard: {
    backgroundColor: kineticColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: kineticColors.borderVariant,
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: kineticColors.accentContainer,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: kineticColors.borderVariant,
  },
  tableHeaderText: {
    flex: 1,
    color: kineticColors.accentForegroundContainer,
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 0.2,
  },
  tableRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: kineticColors.borderVariant,
    alignItems: "center",
  },
  tableRowAlt: { backgroundColor: kineticColors.background },
  cell: { flex: 1, justifyContent: "center" },
  cellName: { color: kineticColors.foreground, fontSize: 14, fontWeight: "600" },
  cellText: { color: kineticColors.foreground, fontSize: 13 },

  // Status
  statusCellContainer: { flexDirection: "row", alignItems: "center", gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },

  // Role badge
  roleBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, alignSelf: "flex-start" },
  roleBadgeText: { fontSize: 12, fontWeight: "700" },

  // Actions
  actionsRow: { flexDirection: "row", gap: 6 },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  actionBtnText: { fontSize: 12, fontWeight: "700" },

  // Empty
  emptyState: { alignItems: "center", paddingVertical: 40, gap: 8 },
  emptyIcon: { fontSize: 36 },
  emptyText: { color: kineticColors.mutedForeground, fontSize: 15 },
});
