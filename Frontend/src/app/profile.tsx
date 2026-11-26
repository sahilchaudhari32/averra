import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { InsiderBottomNav } from "@/components/InsiderBottomNav";
import { TouristBottomNav } from "@/components/TouristBottomNav";
import {
  AppButton,
  Avatar,
  BottomSheet,
  EmptyState,
  ErrorState,
  Skeleton,
  Toast,
} from "@/components/ui";
import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { collectionService, type Collection } from "@/services/collectionService";
import { followService } from "@/services/followService";
import { postService, type Post } from "@/services/postService";

type ProfileTab = "posts" | "gems" | "reviews" | "saved";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<ProfileTab>("posts");
  const [posts, setPosts] = useState<Post[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [menuVisible, setMenuVisible] = useState(false);
  const [postMenuTarget, setPostMenuTarget] = useState<Post | null>(null);
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: "success" | "error" | "info" }>({
    visible: false,
    message: "",
    type: "info",
  });

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ visible: true, message, type });
  }, []);

  const loadProfileData = useCallback(
    async (targetPage = 1, append = false) => {
      if (!user?.userId) return;
      try {
        if (targetPage === 1 && !append) setLoading(true);
        setError("");

        if (targetPage === 1) {
          const [postsRes, countsRes, colsRes] = await Promise.all([
            postService.getPosts({ authorId: user.userId, page: 1, limit: 18 }),
            followService.getCounts(user.userId).catch(() => ({ followersCount: 0, followingCount: 0 })),
            collectionService.getCollections().catch(() => ({ collections: [] })),
          ]);
          setPosts(postsRes.posts || []);
          setTotalPosts(postsRes.total || 0);
          setPage(1);
          setTotalPages(postsRes.totalPages || 1);
          setFollowersCount(countsRes.followersCount || 0);
          setFollowingCount(countsRes.followingCount || 0);
          setCollections(colsRes.collections || []);
        } else {
          const postsRes = await postService.getPosts({
            authorId: user.userId,
            page: targetPage,
            limit: 18,
          });
          setPosts((prev) => [...prev, ...(postsRes.posts || [])]);
          setPage(targetPage);
          setTotalPages(postsRes.totalPages || 1);
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  useEffect(() => {
    loadProfileData(1, false);
  }, [loadProfileData]);

  const handleLogout = () => {
    setMenuVisible(false);
    Alert.alert("Log out", "Are you sure you want to log out of AVERRA?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          await logout();
          (router as any).replace("/login");
        },
      },
    ]);
  };

  const handleDeletePost = (target: Post) => {
    setPostMenuTarget(null);
    Alert.alert("Delete post", `Remove "${target.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await postService.deletePost(target._id);
            showToast("Post deleted", "success");
            loadProfileData(1, false);
          } catch {
            showToast("Failed to delete post.", "error");
          }
        },
      },
    ]);
  };

  const handleSharePost = async (target: Post) => {
    setPostMenuTarget(null);
    try {
      await Share.share({
        message: `Check out ${target.title} on AVERRA!`,
      });
    } catch {
      // ignore
    }
  };

  const displayedPosts = useMemo(() => {
    if (activeTab === "gems") {
      return posts.filter((p) => p.isHiddenGem);
    }
    if (activeTab === "posts") {
      return posts;
    }
    return [];
  }, [activeTab, posts]);

  if (!user) return null;

  const listHeader = (
    <View style={styles.headerContent}>
      {/* Profile Identity Row: Left name/username/bio, Right Avatar 88px */}
      <View style={styles.identityRow}>
        <View style={styles.identityText}>
          <Text style={styles.name}>{user.name}</Text>
          {user.username ? <Text style={styles.username}>@{user.username}</Text> : null}
          {user.bio ? (
            <Text numberOfLines={3} style={styles.bio}>
              {user.bio}
            </Text>
          ) : (
            <Text style={styles.bioMuted}>Explorer on AVERRA</Text>
          )}
        </View>
        <Avatar imageUrl={user.avatarUrl} name={user.name} size={88} />
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{totalPosts}</Text>
          <Text style={styles.statLabel}>Posts</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Followers: ${followersCount}`}
          onPress={() => (router as any).push(`/followers/${user.userId}?tab=followers`)}
          style={styles.statBox}
        >
          <Text style={styles.statVal}>{followersCount}</Text>
          <Text style={styles.statLabel}>Followers</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Following: ${followingCount}`}
          onPress={() => (router as any).push(`/followers/${user.userId}?tab=following`)}
          style={styles.statBox}
        >
          <Text style={styles.statVal}>{followingCount}</Text>
          <Text style={styles.statLabel}>Following</Text>
        </Pressable>
      </View>

      {/* Primary Action */}
      <AppButton
        label="Edit Profile"
        variant="secondary"
        onPress={() => (router as any).push("/edit-profile")}
      />

      {/* Tabs */}
      <View style={styles.tabsRow}>
        {(
          [
            { key: "posts", label: "Posts", icon: "grid" },
            { key: "gems", label: "Gems", icon: "award" },
            { key: "reviews", label: "Reviews", icon: "star" },
            { key: "saved", label: "Saved", icon: "bookmark" },
          ] as Array<{ key: ProfileTab; label: string; icon: keyof typeof Feather.glyphMap }>
        ).map((tab) => {
          const selected = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected }}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.tabBtn, selected && styles.tabBtnActive]}
            >
              <Feather
                name={tab.icon}
                size={18}
                color={selected ? Colors.forestGreen : Colors.textMuted}
              />
              <Text style={[styles.tabText, selected && styles.tabTextActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      {/* Top Bar: Logo left, 3-dot menu right */}
      <View style={styles.topBar}>
        <Image
          source={require("../../assets/images/averra-mascot.png")}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="AVERRA logo"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profile menu"
          onPress={() => setMenuVisible(true)}
          style={({ pressed }) => [styles.menuBtn, pressed && styles.pressed]}
        >
          <Feather name="more-vertical" size={22} color={Colors.textPrimary} />
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.skeletonWrap}>
          <Skeleton height={110} borderRadius={BorderRadius.card} />
          <Skeleton height={44} borderRadius={BorderRadius.card} />
          <View style={styles.skeletonGridRow}>
            <Skeleton height={110} style={{ flex: 1 }} />
            <Skeleton height={110} style={{ flex: 1 }} />
            <Skeleton height={110} style={{ flex: 1 }} />
          </View>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <ErrorState
            title="Could not load profile"
            message={error}
            onAction={() => loadProfileData(1, false)}
          />
        </View>
      ) : activeTab === "saved" ? (
        <FlatList
          data={collections}
          numColumns={2}
          key="saved-grid"
          keyExtractor={(item) => item._id}
          ListHeaderComponent={listHeader}
          columnWrapperStyle={styles.savedRow}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadProfileData(1, false);
              }}
              tintColor={Colors.forestGreen}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="No saved collections"
              message="Save places you love into collections."
              actionLabel="Browse Saved"
              onAction={() => (router as any).push("/saved")}
            />
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.name}
              onPress={() => (router as any).push(`/collections/${item._id}`)}
              style={styles.savedCard}
            >
              <Feather name="folder" size={22} color={Colors.forestGreen} />
              <Text numberOfLines={1} style={styles.savedName}>
                {item.name}
              </Text>
              <Text style={styles.savedCount}>{item.itemCount} items</Text>
            </Pressable>
          )}
        />
      ) : (
        <FlatList
          data={displayedPosts}
          numColumns={3}
          key="posts-grid"
          keyExtractor={(item) => item._id}
          ListHeaderComponent={listHeader}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.listContent}
          onEndReached={() => {
            if (activeTab === "posts" && page < totalPages) {
              loadProfileData(page + 1, true);
            }
          }}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadProfileData(1, false);
              }}
              tintColor={Colors.forestGreen}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title={
                activeTab === "gems"
                  ? "No hidden gems yet"
                  : activeTab === "reviews"
                  ? "No reviews yet"
                  : "No posts yet"
              }
              message={
                activeTab === "reviews"
                  ? "Reviews you write on travel spots will appear here."
                  : "Share your first travel discovery with the community."
              }
              actionLabel={activeTab === "reviews" ? undefined : "Create Post"}
              onAction={activeTab === "reviews" ? undefined : () => (router as any).push("/create")}
            />
          }
          renderItem={({ item }) => {
            const img = item.images?.[0]?.thumbnailUrl || item.images?.[0]?.url;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={() => (router as any).push(`/post/${item._id}`)}
                onLongPress={() => setPostMenuTarget(item)}
                style={styles.gridTile}
              >
                {img ? (
                  <Image
                    source={img}
                    style={styles.gridImage}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                ) : (
                  <View style={styles.gridFallback}>
                    <Feather name="image" size={20} color={Colors.icon} />
                  </View>
                )}
                {item.isHiddenGem ? (
                  <View style={styles.gemDot}>
                    <Feather name="award" size={11} color={Colors.textOnDark} />
                  </View>
                ) : null}
              </Pressable>
            );
          }}
        />
      )}

      {/* 3-dot Menu BottomSheet */}
      <BottomSheet visible={menuVisible} onClose={() => setMenuVisible(false)} title="Menu">
        <View style={styles.menuList}>
          {[
            { label: "Edit Profile", icon: "edit-2", route: "/edit-profile" },
            { label: "Settings & Legal", icon: "settings", route: "/settings" },
            { label: "Notifications", icon: "bell", route: "/notifications" },
            { label: "Saved Collections", icon: "bookmark", route: "/saved" },
            { label: "Messages", icon: "message-circle", route: "/messages" },
          ].map((item) => (
            <Pressable
              key={item.route}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() => {
                setMenuVisible(false);
                (router as any).push(item.route);
              }}
              style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
            >
              <Feather name={item.icon as any} size={18} color={Colors.textPrimary} />
              <Text style={styles.menuRowText}>{item.label}</Text>
              <Feather name="chevron-right" size={18} color={Colors.textMuted} />
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log out"
            onPress={handleLogout}
            style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
          >
            <Feather name="log-out" size={18} color={Colors.error} />
            <Text style={[styles.menuRowText, { color: Colors.error }]}>Log out</Text>
          </Pressable>
        </View>
      </BottomSheet>

      {/* Post Tile Options */}
      <BottomSheet
        visible={Boolean(postMenuTarget)}
        onClose={() => setPostMenuTarget(null)}
        title={postMenuTarget?.title || "Post options"}
      >
        <View style={styles.menuList}>
          {postMenuTarget ? (
            <>
              <AppButton
                label="View post"
                variant="secondary"
                onPress={() => {
                  const id = postMenuTarget._id;
                  setPostMenuTarget(null);
                  (router as any).push(`/post/${id}`);
                }}
              />
              <AppButton
                label="Share"
                variant="secondary"
                onPress={() => handleSharePost(postMenuTarget)}
              />
              <AppButton
                label="Delete post"
                variant="danger"
                onPress={() => handleDeletePost(postMenuTarget)}
              />
            </>
          ) : null}
        </View>
      </BottomSheet>

      <Toast
        visible={toast.visible}
        message={toast.message}
        variant={toast.type}
        onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))}
      />

      {user.role === "insider" ? (
        <InsiderBottomNav currentTab="profile" />
      ) : (
        <TouristBottomNav activeTab="profile" />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  logo: {
    width: 34,
    height: 34,
  },
  menuBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  skeletonWrap: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  skeletonGridRow: {
    flexDirection: "row",
    gap: Spacing.half,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingBottom: Spacing.six,
  },
  headerContent: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  identityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.three,
  },
  identityText: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...Typography.h1,
    color: Colors.textPrimary,
  },
  username: {
    ...Typography.label,
    color: Colors.forestGreen,
  },
  bio: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  bioMuted: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    paddingVertical: Spacing.two,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  statVal: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  tabsRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minHeight: 44,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabBtnActive: {
    borderBottomColor: Colors.forestGreen,
  },
  tabText: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontWeight: "600",
  },
  tabTextActive: {
    color: Colors.forestGreen,
    fontWeight: "700",
  },
  gridRow: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.half,
    marginBottom: Spacing.half,
  },
  gridTile: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: "33%",
    borderRadius: BorderRadius.small,
    overflow: "hidden",
    backgroundColor: Colors.surfaceMuted,
    position: "relative",
  },
  gridImage: {
    width: "100%",
    height: "100%",
  },
  gridFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  gemDot: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.deepForest,
    alignItems: "center",
    justifyContent: "center",
  },
  savedRow: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },
  savedCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    padding: Spacing.three,
    gap: 6,
  },
  savedName: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  savedCount: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  menuList: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.two,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    minHeight: 48,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  menuRowText: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.85,
  },
});
