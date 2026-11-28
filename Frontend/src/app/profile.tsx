import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Pressable, RefreshControl, Share, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ProfileHeader, type ProfileTab } from "@/components/profile/ProfileHeader";
import { ProfileSheets } from "@/components/profile/ProfileSheets";
import { TouristBottomNav } from "@/components/TouristBottomNav";
import { EmptyState, ErrorState, Skeleton, Toast } from "@/components/ui";
import { BorderRadius, Colors } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { collectionService, type Collection } from "@/services/collectionService";
import { followService } from "@/services/followService";
import { postService, type Post } from "@/services/postService";
import { profileStyles as styles } from "@/styles/profile.styles";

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
    visible: false, message: "", type: "info",
  });

  const loadProfileData = useCallback(async (targetPage = 1, append = false) => {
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
        const postsRes = await postService.getPosts({ authorId: user.userId, page: targetPage, limit: 18 });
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
  }, [user]);

  useEffect(() => { loadProfileData(1, false); }, [loadProfileData]);

  const handleLogout = () => {
    setMenuVisible(false);
    Alert.alert("Log out", "Are you sure you want to log out of AVERRA?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: async () => { await logout(); (router as any).replace("/login"); } },
    ]);
  };

  const handleDeletePost = (target: Post) => {
    setPostMenuTarget(null);
    Alert.alert("Delete post", `Remove "${target.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete", style: "destructive",
        onPress: async () => {
          try {
            await postService.deletePost(target._id);
            setToast({ visible: true, message: "Post deleted", type: "success" });
            loadProfileData(1, false);
          } catch {
            setToast({ visible: true, message: "Failed to delete post.", type: "error" });
          }
        },
      },
    ]);
  };

  const handleSharePost = async (target: Post) => {
    setPostMenuTarget(null);
    try { await Share.share({ message: `Check out ${target.title} on AVERRA!` }); } catch {}
  };

  const displayedPosts = useMemo(() => {
    if (activeTab === "gems") return posts.filter((p) => p.isHiddenGem);
    if (activeTab === "posts") return posts;
    return [];
  }, [activeTab, posts]);

  if (!user) return null;

  const headerEl = (
    <ProfileHeader
      user={user}
      totalPosts={totalPosts}
      followersCount={followersCount}
      followingCount={followingCount}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onPressFollowers={() => (router as any).push(`/followers/${user.userId}?tab=followers`)}
      onPressFollowing={() => (router as any).push(`/followers/${user.userId}?tab=following`)}
      onPressEdit={() => (router as any).push("/edit-profile")}
    />
  );

  const refreshCtrl = (
    <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadProfileData(1, false); }} tintColor={Colors.forestGreen} />
  );

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.topBar}>
        <Image source={require("../../assets/images/averra-mascot.png")} style={styles.logo} contentFit="contain" accessibilityLabel="AVERRA logo" />
        <Pressable accessibilityRole="button" accessibilityLabel="Profile menu" onPress={() => setMenuVisible(true)} style={({ pressed }) => [styles.menuBtn, pressed && styles.pressed]}>
          <Feather name="more-vertical" size={22} color={Colors.textPrimary} />
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.skeletonWrap}>
          <Skeleton height={110} borderRadius={BorderRadius.card} />
          <Skeleton height={44} borderRadius={BorderRadius.card} />
          <View style={styles.skeletonGridRow}><Skeleton height={110} style={{ flex: 1 }} /><Skeleton height={110} style={{ flex: 1 }} /><Skeleton height={110} style={{ flex: 1 }} /></View>
        </View>
      ) : error ? (
        <View style={styles.center}><ErrorState title="Could not load profile" message={error} onAction={() => loadProfileData(1, false)} /></View>
      ) : activeTab === "saved" ? (
        <FlatList
          data={collections} numColumns={2} key="saved-grid" keyExtractor={(item) => item._id}
          ListHeaderComponent={headerEl} columnWrapperStyle={styles.savedRow} contentContainerStyle={styles.listContent} refreshControl={refreshCtrl}
          ListEmptyComponent={<EmptyState title="No saved collections" message="Save places you love into collections." actionLabel="Browse Saved" onAction={() => (router as any).push("/saved")} />}
          renderItem={({ item }) => (
            <Pressable accessibilityRole="button" accessibilityLabel={item.name} onPress={() => (router as any).push(`/collections/${item._id}`)} style={styles.savedCard}>
              <Feather name="folder" size={22} color={Colors.forestGreen} />
              <Text numberOfLines={1} style={styles.savedName}>{item.name}</Text>
              <Text style={styles.savedCount}>{item.itemCount} items</Text>
            </Pressable>
          )}
        />
      ) : (
        <FlatList
          data={displayedPosts} numColumns={3} key="posts-grid" keyExtractor={(item) => item._id}
          ListHeaderComponent={headerEl} columnWrapperStyle={styles.gridRow} contentContainerStyle={styles.listContent} refreshControl={refreshCtrl}
          onEndReached={() => { if (activeTab === "posts" && page < totalPages) loadProfileData(page + 1, true); }}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <EmptyState
              title={activeTab === "gems" ? "No hidden gems yet" : activeTab === "reviews" ? "No reviews yet" : "No posts yet"}
              message={activeTab === "reviews" ? "Reviews you write on travel spots will appear here." : "Share your first travel discovery with the community."}
              actionLabel={activeTab === "reviews" ? undefined : "Create Post"}
              onAction={activeTab === "reviews" ? undefined : () => (router as any).push("/create")}
            />
          }
          renderItem={({ item }) => {
            const img = item.images?.[0]?.thumbnailUrl || item.images?.[0]?.url;
            return (
              <Pressable accessibilityRole="button" accessibilityLabel={item.title} onPress={() => (router as any).push(`/post/${item._id}`)} onLongPress={() => setPostMenuTarget(item)} style={styles.gridTile}>
                {img ? <Image source={img} style={styles.gridImage} contentFit="cover" cachePolicy="memory-disk" /> : <View style={styles.gridFallback}><Feather name="image" size={20} color={Colors.icon} /></View>}
                {item.isHiddenGem ? <View style={styles.gemDot}><Feather name="award" size={11} color={Colors.textOnDark} /></View> : null}
              </Pressable>
            );
          }}
        />
      )}

      <ProfileSheets
        menuVisible={menuVisible} onCloseMenu={() => setMenuVisible(false)} onNavigate={(r) => (router as any).push(r)} onLogout={handleLogout}
        postTarget={postMenuTarget} onClosePostMenu={() => setPostMenuTarget(null)} onViewPost={(id) => (router as any).push(`/post/${id}`)}
        onSharePost={handleSharePost} onDeletePost={handleDeletePost}
      />
      <Toast visible={toast.visible} message={toast.message} variant={toast.type} onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))} />
      <TouristBottomNav activeTab="profile" />
    </SafeAreaView>
  );
}
