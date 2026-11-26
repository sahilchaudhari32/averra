import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  AppChip,
  Avatar,
  EmptyState,
  ErrorState,
  FollowButton,
  HeaderBar,
  Skeleton,
} from "@/components/ui";
import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";
import { followService } from "@/services/followService";

export default function ProviderProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const providerId = (params.id as string) || "";
  const { user: currentUser } = useAuth();

  const [provider, setProvider] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [experiences, setExperiences] = useState<any[]>([]);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadProviderProfile = useCallback(async () => {
    if (!providerId) return;
    try {
      setError("");
      const [res, countsRes, followRes] = await Promise.all([
        api.get(`/providers/${providerId}`),
        followService.getCounts(providerId).catch(() => ({ followersCount: 0, followingCount: 0 })),
        currentUser && currentUser.userId !== providerId
          ? followService.isFollowing(providerId).catch(() => ({ isFollowing: false }))
          : Promise.resolve({ isFollowing: false }),
      ]);

      setProvider(res.data.data.provider);
      setExperiences(res.data.data.experiences || []);
      setPosts(res.data.data.posts || []);
      setFollowersCount(countsRes.followersCount || 0);
      setFollowingCount(countsRes.followingCount || 0);
      setIsFollowing(Boolean(followRes.isFollowing));
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load user profile.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [providerId, currentUser]);

  useEffect(() => {
    loadProviderProfile();
  }, [loadProviderProfile]);

  const handleFollowChange = async (next: boolean) => {
    if (next) {
      const res = await followService.followUser(providerId);
      setIsFollowing(res.followed);
      if (res.followed) setFollowersCount((c) => c + 1);
      return res.followed;
    }
    const res = await followService.unfollowUser(providerId);
    setIsFollowing(!res.unfollowed);
    if (res.unfollowed) setFollowersCount((c) => Math.max(0, c - 1));
    return !res.unfollowed;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
        <HeaderBar title="Profile" onBack={() => router.back()} />
        <View style={styles.skeletonWrap}>
          <Skeleton height={120} borderRadius={BorderRadius.card} />
          <Skeleton height={44} borderRadius={BorderRadius.card} />
          <View style={styles.skeletonRow}>
            <Skeleton height={110} style={{ flex: 1 }} />
            <Skeleton height={110} style={{ flex: 1 }} />
            <Skeleton height={110} style={{ flex: 1 }} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !provider) {
    return (
      <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
        <HeaderBar title="Profile" onBack={() => router.back()} />
        <View style={styles.center}>
          <ErrorState
            title="Could not load profile"
            message={error || "User not found."}
            onAction={loadProviderProfile}
          />
        </View>
      </SafeAreaView>
    );
  }

  const isSelf = currentUser?.userId === providerId;

  const listHeader = (
    <View style={styles.headerBlock}>
      <View style={styles.identityRow}>
        <View style={styles.identityText}>
          <Text style={styles.name}>{provider.name}</Text>
          {provider.username ? (
            <Text style={styles.username}>@{provider.username}</Text>
          ) : null}
          <View style={styles.badgesRow}>
            {provider.role === "insider" ? (
              <AppChip label="Local Insider" />
            ) : (
              <AppChip label="Explorer" />
            )}
            {provider.homeCity ? <AppChip label={provider.homeCity} /> : null}
          </View>
          {provider.bio ? <Text style={styles.bio}>{provider.bio}</Text> : null}
        </View>
        <Avatar imageUrl={provider.avatarUrl} name={provider.name} size={82} />
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{posts.length}</Text>
          <Text style={styles.statLabel}>Posts</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Followers: ${followersCount}`}
          onPress={() => (router as any).push(`/followers/${providerId}?tab=followers`)}
          style={styles.statBox}
        >
          <Text style={styles.statVal}>{followersCount}</Text>
          <Text style={styles.statLabel}>Followers</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Following: ${followingCount}`}
          onPress={() => (router as any).push(`/followers/${providerId}?tab=following`)}
          style={styles.statBox}
        >
          <Text style={styles.statVal}>{followingCount}</Text>
          <Text style={styles.statLabel}>Following</Text>
        </Pressable>
      </View>

      {!isSelf && currentUser ? (
        <View style={styles.followRow}>
          <FollowButton isFollowing={isFollowing} onChange={handleFollowChange} />
        </View>
      ) : null}

      {experiences.length > 0 ? (
        <View style={styles.expSection}>
          <Text style={styles.sectionHeading}>Hosted Experiences ({experiences.length})</Text>
          <FlatList
            horizontal
            data={experiences}
            keyExtractor={(item) => item._id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.expList}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={() => (router as any).push(`/experience/${item._id}`)}
                style={styles.expCard}
              >
                <Image
                  source={item.images?.[0] || item.media?.[0]?.imageUrl}
                  style={styles.expImg}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                />
                <View style={styles.expBody}>
                  <Text numberOfLines={1} style={styles.expTitle}>
                    {item.title}
                  </Text>
                  <Text style={styles.expMeta}>
                    {item.city || "Experience"}
                  </Text>
                </View>
              </Pressable>
            )}
          />
        </View>
      ) : null}

      <Text style={styles.sectionHeading}>Shared Places ({posts.length})</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <HeaderBar title={provider.name} onBack={() => router.back()} />

      <FlatList
        data={posts}
        numColumns={3}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={listHeader}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadProviderProfile();
            }}
            tintColor={Colors.forestGreen}
          />
        }
        ListEmptyComponent={
          <EmptyState
            title="No posts shared yet"
            message="Discoveries shared by this explorer will appear here."
          />
        }
        renderItem={({ item }) => {
          const img = item.images?.[0]?.thumbnailUrl || item.images?.[0]?.url;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.title}
              onPress={() => (router as any).push(`/post/${item._id}`)}
              style={styles.tile}
            >
              {img ? (
                <Image source={img} style={styles.tileImg} contentFit="cover" cachePolicy="memory-disk" />
              ) : (
                <View style={styles.tileFallback}>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  skeletonWrap: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  skeletonRow: {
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
  headerBlock: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  identityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  identityText: {
    flex: 1,
    gap: 4,
  },
  name: {
    ...Typography.h1,
    color: Colors.textPrimary,
  },
  username: {
    ...Typography.label,
    color: Colors.forestGreen,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.one,
    marginTop: 2,
  },
  bio: {
    ...Typography.body,
    color: Colors.textSecondary,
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
  followRow: {
    alignItems: "flex-start",
  },
  sectionHeading: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  expSection: {
    gap: Spacing.two,
  },
  expList: {
    gap: Spacing.two,
  },
  expCard: {
    width: 180,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    overflow: "hidden",
  },
  expImg: {
    width: "100%",
    height: 100,
    backgroundColor: Colors.surfaceMuted,
  },
  expBody: {
    padding: Spacing.two,
  },
  expTitle: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  expMeta: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  gridRow: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.half,
    marginBottom: Spacing.half,
  },
  tile: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: "33%",
    borderRadius: BorderRadius.small,
    overflow: "hidden",
    backgroundColor: Colors.surfaceMuted,
    position: "relative",
  },
  tileImg: {
    width: "100%",
    height: "100%",
  },
  tileFallback: {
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
});
