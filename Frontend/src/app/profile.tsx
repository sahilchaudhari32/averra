import { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { TouristBottomNav } from "@/components/TouristBottomNav";
import { InsiderBottomNav } from "@/components/InsiderBottomNav";
import { useAuth } from "@/context/AuthContext";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function ProfileScreen() {
  const { user, logout, updateProfile } = useAuth();
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [homeCity, setHomeCity] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("posts");
  const [posts, setPosts] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setBio(user.bio || "");
      setHomeCity(user.homeCity || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const handleSave = async () => {
    setError("");
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        bio: bio.trim(),
        homeCity: homeCity.trim(),
        phone: phone.trim(),
      });
      setIsEditing(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    (router as any).replace("/login");
  };

  if (!user) return null;

  const roleLabel =
    user.role === "admin"
      ? "Administrator"
      : user.role === "insider"
      ? "Local Insider & Guide"
      : "Traveler / Explorer";

  return (
    <View style={styles.screenWrapper}>
      <View style={styles.header}>
        <Text style={styles.brandTitle}>AVERRA</Text>
        <Text style={styles.screenTitle}>My Profile</Text>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatarCircle}>
            {user.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={styles.avatarImg} />
            ) : (
              <Ionicons name="person" size={44} color={Colors.primary} />
            )}
          </View>

          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
          {user.username && (
            <Text style={styles.userUsername}>@{user.username}</Text>
          )}

          <View style={styles.rolePill}>
            <Ionicons
              name={user.role === "insider" ? "sparkles" : user.role === "admin" ? "shield" : "compass"}
              size={13}
              color={Colors.primary}
            />
            <Text style={styles.rolePillText}>{roleLabel}</Text>
          </View>

          {user.verificationStatus === "verified" ? (
            <View style={styles.verifiedRow}>
              <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
              <Text style={styles.verifiedText}>Verified Identity</Text>
            </View>
          ) : null}

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.editProfileButton} onPress={() => setIsEditing(true)}>
              <Ionicons name="create-outline" size={16} color={Colors.primary} />
              <Text style={styles.editProfileText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.messageButton}>
              <Ionicons name="mail-outline" size={16} color={Colors.primary} />
              <Text style={styles.messageButtonText}>Message</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Menu Strip */}
        <View style={styles.menuStrip}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => (router as any).push("/notifications")}
          >
            <View style={styles.menuIconCircle}>
              <Ionicons name="notifications-outline" size={18} color={Colors.primary} />
            </View>
            <Text style={styles.menuItemText}>Notifications</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => (router as any).push("/messages")}
          >
            <View style={styles.menuIconCircle}>
              <Ionicons name="mail-outline" size={18} color={Colors.primary} />
            </View>
            <Text style={styles.menuItemText}>Messages</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => (router as any).push("/settings")}
          >
            <View style={styles.menuIconCircle}>
              <Ionicons name="settings-outline" size={18} color={Colors.primary} />
            </View>
            <Text style={styles.menuItemText}>Settings & Legal</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Edit or Details View */}
        <View style={styles.detailsCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.detailsSectionTitle}>Account Details</Text>
            {!isEditing && (
              <TouchableOpacity onPress={() => setIsEditing(true)}>
                <Text style={styles.editActionText}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          {isEditing ? (
            <View style={styles.editForm}>
              <Input label="Full Name" value={name} onChangeText={setName} />
              <Input
                label="Username"
                value={user.username || ""}
                onChangeText={setName}
              />
              <Input
                label="Home City"
                value={homeCity}
                onChangeText={setHomeCity}
                placeholder="e.g. Ahmedabad, Jaipur"
              />
              <Input
                label="Phone Number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
              <Input
                label="Bio / About Me"
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={3}
              />

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <View style={styles.editButtonRow}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => {
                    setIsEditing(false);
                    setError("");
                  }}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <Button title="Save Changes" onPress={handleSave} loading={saving} />
              </View>
            </View>
          ) : (
            <View style={styles.infoList}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Home City</Text>
                <Text style={styles.infoValue}>{user.homeCity || "Not set"}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{user.phone || "Not set"}</Text>
              </View>

              {user.languages && user.languages.length > 0 && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Languages</Text>
                  <Text style={styles.infoValue}>{user.languages.join(", ")}</Text>
                </View>
              )}

              {user.providerType && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Host Type</Text>
                  <Text style={styles.infoValue}>{user.providerType}</Text>
                </View>
              )}

              {user.bio ? (
                <View style={styles.bioContainer}>
                  <Text style={styles.infoLabel}>Bio</Text>
                  <Text style={styles.bioContent}>{user.bio}</Text>
                </View>
              ) : null}
            </View>
          )}
        </View>

        {/* Post Grid Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "posts" && styles.tabButtonActive]}
            onPress={() => setActiveTab("posts")}
          >
            <Ionicons name="grid" size={22} color={activeTab === "posts" ? Colors.primary : Colors.textSecondary} />
            <Text style={[styles.tabLabel, activeTab === "posts" && styles.tabLabelActive]}>Posts</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "gems" && styles.tabButtonActive]}
            onPress={() => setActiveTab("gems")}
          >
            <Ionicons name="diamond" size={22} color={activeTab === "gems" ? Colors.primary : Colors.textSecondary} />
            <Text style={[styles.tabLabel, activeTab === "gems" && styles.tabLabelActive]}>Hidden Gems</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "reviews" && styles.tabButtonActive]}
            onPress={() => setActiveTab("reviews")}
          >
            <Ionicons name="star" size={22} color={activeTab === "reviews" ? Colors.primary : Colors.textSecondary} />
            <Text style={[styles.tabLabel, activeTab === "reviews" && styles.tabLabelActive]}>Reviews</Text>
          </TouchableOpacity>
          {activeTab === "saved" || true && (
            <TouchableOpacity
              style={[styles.tabButton, activeTab === "saved" && styles.tabButtonActive]}
              onPress={() => setActiveTab("saved")}
            >
              <Ionicons name="bookmark" size={22} color={activeTab === "saved" ? Colors.primary : Colors.textSecondary} />
              <Text style={[styles.tabLabel, activeTab === "saved" && styles.tabLabelActive]}>Saved</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Posts Grid */}
        <View style={styles.gridContainer}>
          {posts.length === 0 ? (
            <View style={styles.emptyGrid}>
              <Ionicons name="image-outline" size={48} color={Colors.textSecondary} />
              <Text style={styles.emptyGridText}>No posts yet</Text>
              <Text style={styles.emptyGridSub}>Share your first discovery!</Text>
            </View>
          ) : (
            <FlatList
              data={posts}
              numColumns={3}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.gridItem}>
                  <Image
                    source={{ uri: item.images?.[0]?.url || "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=400" }}
                    style={styles.gridImage}
                  />
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item._id || item.id}
              contentContainerStyle={styles.gridContent}
            />
          )}
        </View>
      </ScrollView>

      {user.role === "insider" ? (
        <InsiderBottomNav currentTab="profile" />
      ) : (
        <TouristBottomNav currentTab="profile" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingTop: 48,
    paddingBottom: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  brandTitle: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 2,
    color: Colors.primary,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
    marginTop: 2,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: 100,
    maxWidth: 540,
    width: "100%",
    alignSelf: "center",
  },
  userCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.four,
    borderRadius: BorderRadius.large,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.three,
    ...Shadow.light,
  },
  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatarImg: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  userName: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
  },
  userEmail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  userUsername: {
    fontSize: 13,
    color: Colors.forestGreen,
    fontWeight: "600",
    marginTop: 2,
  },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.three,
    paddingVertical: 4,
    borderRadius: BorderRadius.small,
    marginTop: Spacing.two,
  },
  rolePillText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.forestGreen,
  },
  verifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: Spacing.one,
  },
  verifiedText: {
    fontSize: 11,
    color: Colors.success,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: Spacing.four,
    width: "100%",
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: Spacing.half,
  },
  actionButtons: {
    flexDirection: "row",
    gap: Spacing.two,
    marginTop: Spacing.three,
    width: "100%",
  },
  editProfileButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    paddingVertical: Spacing.two,
    gap: Spacing.one,
  },
  editProfileText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary,
  },
  messageButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.medium,
    paddingVertical: Spacing.two,
    gap: Spacing.one,
  },
  messageButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textOnPrimary,
  },
  menuStrip: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.three,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.three,
  },
  menuIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.three,
  },
  menuItemText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: 56,
  },
  detailsCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.four,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.three,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.three,
  },
  detailsSectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  editActionText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.primary,
  },
  infoList: {
    gap: Spacing.two,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.one,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  infoLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text,
  },
  bioContainer: {
    paddingTop: Spacing.two,
  },
  bioContent: {
    fontSize: 13,
    color: Colors.text,
    lineHeight: 19,
    marginTop: 4,
  },
  editForm: {
    gap: Spacing.two,
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    marginBottom: Spacing.one,
  },
  editButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  cancelBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  cancelBtnText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  tabsContainer: {
    flexDirection: "row",
    marginBottom: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.one,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    paddingVertical: Spacing.two,
    marginRight: Spacing.four,
  },
  tabButtonActive: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  tabLabelActive: {
    color: Colors.primary,
  },
  gridContainer: {
    width: "100%",
  },
  gridContent: {
    paddingHorizontal: Spacing.two,
  },
  gridItem: {
    width: (330 - 12) / 3,
    aspectRatio: 1,
    margin: 2,
    backgroundColor: Colors.surfaceMuted,
    overflow: "hidden",
    borderRadius: BorderRadius.small,
  },
  gridImage: {
    width: "100%",
    height: "100%",
  },
  emptyGrid: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.six,
  },
  emptyGridText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginTop: Spacing.three,
  },
  emptyGridSub: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
