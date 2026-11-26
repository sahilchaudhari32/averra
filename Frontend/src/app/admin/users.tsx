import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { AdminHeaderNav } from "@/components/AdminHeaderNav";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Loading } from "@/components/Loading";
import { adminService } from "@/services/adminService";
import { type User } from "@/services/authService";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function AdminUsersScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await adminService.listUsers(
        roleFilter === "all" ? undefined : roleFilter
      );
      setUsers(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const handleToggleStatus = async (user: User) => {
    const newStatus = user.status === "suspended" ? "active" : "suspended";
    const userId = (user as any)._id || user.userId;
    setTogglingId(userId);

    try {
      await adminService.updateUserStatus(userId, newStatus);
      setUsers((prev) =>
        prev.map((u) => {
          const id = (u as any)._id || u.userId;
          return id === userId ? { ...u, status: newStatus } : u;
        })
      );
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to update user status.");
    } finally {
      setTogglingId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.homeCity && u.homeCity.toLowerCase().includes(q))
    );
  });

  return (
    <SafeAreaView style={[styles.screenWrapper, { backgroundColor: Colors.surface }]} edges={["top"]}>
      <AdminHeaderNav activeSection="users" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.banner}>
          <Text style={styles.title}>User Management</Text>
          <Text style={styles.subtitle}>
            Manage registered travelers and verified local insiders across Indian cities.
          </Text>
        </View>

        {/* Search bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, email, or city..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor={Colors.textSecondary}
          />
        </View>

        {/* Filter bar */}
        <View style={styles.filterBar}>
          {[
            { id: "all", label: "All Users" },
            { id: "insider", label: "Local Insiders" },
            { id: "tourist", label: "Tourists" },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.filterChip,
                roleFilter === tab.id && styles.filterChipActive,
              ]}
              onPress={() => setRoleFilter(tab.id)}
            >
              <Text
                style={[
                  styles.filterText,
                  roleFilter === tab.id && styles.filterTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            title="No Users Found"
            subtitle="No user accounts match the current filters."
          />
        ) : (
          filteredUsers.map((user) => {
            const userId = (user as any)._id || user.userId;
            const isSuspended = user.status === "suspended";

            return (
              <View key={userId} style={styles.userCard}>
                <View style={styles.userHeader}>
                  <View style={styles.avatarWrap}>
                    <Ionicons
                      name={user.role === "insider" ? "sparkles" : "person"}
                      size={20}
                      color={Colors.primary}
                    />
                  </View>

                  <View style={styles.userInfoCol}>
                    <View style={styles.nameRow}>
                      <Text style={styles.userName}>{user.name}</Text>
                      {user.verificationStatus === "verified" ? (
                        <View style={styles.verifiedBadge}>
                          <Ionicons name="checkmark-circle" size={12} color={Colors.success} />
                          <Text style={styles.verifiedText}>Verified</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.userEmail}>{user.email}</Text>
                  </View>

                  <View
                    style={[
                      styles.roleBadge,
                      user.role === "admin"
                        ? styles.adminBadge
                        : user.role === "insider"
                        ? styles.insiderBadge
                        : styles.touristBadge,
                    ]}
                  >
                    <Text style={styles.roleBadgeText}>{user.role.toUpperCase()}</Text>
                  </View>
                </View>

                {/* Details row */}
                <View style={styles.userMetaRow}>
                  {user.homeCity ? (
                    <Text style={styles.metaItem}>
                      City: <Text style={styles.bold}>{user.homeCity}</Text>
                    </Text>
                  ) : null}
                  {user.providerType ? (
                    <Text style={styles.metaItem}>
                      Type: <Text style={styles.bold}>{user.providerType}</Text>
                    </Text>
                  ) : null}
                  <Text style={styles.metaItem}>
                    Account:{" "}
                    <Text
                      style={[
                        styles.bold,
                        isSuspended ? { color: Colors.error } : { color: Colors.success },
                      ]}
                    >
                      {isSuspended ? "SUSPENDED" : "ACTIVE"}
                    </Text>
                  </Text>
                </View>

                {/* Action button if not self admin */}
                {user.role !== "admin" && (
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={[
                        styles.statusBtn,
                        isSuspended ? styles.reactivateBtn : styles.suspendBtn,
                      ]}
                      onPress={() => handleToggleStatus(user)}
                      disabled={togglingId === userId}
                    >
                      <Text
                        style={[
                          styles.statusBtnText,
                          isSuspended ? styles.reactivateBtnText : styles.suspendBtnText,
                        ]}
                      >
                        {togglingId === userId
                          ? "Updating..."
                          : isSuspended
                          ? "Reactivate Account"
                          : "Suspend Account"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  banner: {
    marginBottom: Spacing.three,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.two,
  },
  searchInput: {
    flex: 1,
    marginLeft: Spacing.two,
    fontSize: 14,
    color: Colors.text,
  },
  filterBar: {
    flexDirection: "row",
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  filterChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.textOnPrimary,
  },
  userCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.light,
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.two,
  },
  avatarWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  userInfoCol: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  userName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: Colors.successLight,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  verifiedText: {
    fontSize: 9,
    fontWeight: "700",
    color: Colors.forestGreen,
  },
  userEmail: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  roleBadge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  adminBadge: {
    backgroundColor: Colors.warningLight,
  },
  insiderBadge: {
    backgroundColor: Colors.surfaceMuted,
  },
  touristBadge: {
    backgroundColor: Colors.surfaceMuted,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  userMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.three,
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.borderLight,
    marginTop: Spacing.one,
  },
  metaItem: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  bold: {
    fontWeight: "600",
    color: Colors.text,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: Spacing.two,
  },
  statusBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 5,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
  },
  statusBtnText: {
    fontSize: 12,
    fontWeight: "600",
  },
  suspendBtn: {
    backgroundColor: Colors.errorLight,
    borderColor: Colors.error,
  },
  suspendBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.error,
  },
  reactivateBtn: {
    backgroundColor: Colors.successLight,
    borderColor: Colors.forestGreen,
  },
  reactivateBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.forestGreen,
  },
});
