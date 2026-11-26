import Feather from "@expo/vector-icons/Feather";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  AppInput,
  Avatar,
  EmptyState,
  ErrorState,
  FollowButton,
  HeaderBar,
  Skeleton,
} from "@/components/ui";
import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { followService, type UserProfile } from "@/services/followService";

const PAGE_LIMIT = 20;

export default function FollowersScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const userId = (params.userId as string) || "";
  const initialTab = params.tab === "following" ? "following" : "followers";
  const { user: currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<"followers" | "following">(initialTab);
  const [search, setSearch] = useState("");
  const [list, setList] = useState<UserProfile[]>([]);
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const loadList = useCallback(
    async (tab: "followers" | "following", targetPage = 1, append = false) => {
      if (!userId) return;
      try {
        if (targetPage === 1 && !append) setLoading(true);
        setError("");
        const res =
          tab === "followers"
            ? await followService.getFollowers(userId, { page: targetPage, limit: PAGE_LIMIT })
            : await followService.getFollowing(userId, { page: targetPage, limit: PAGE_LIMIT });

        const items =
          tab === "followers"
            ? (res as { followers: UserProfile[] }).followers || []
            : (res as { following: UserProfile[] }).following || [];

        setList((prev) => (append ? [...prev, ...items] : items));
        setPage(targetPage);
        setTotalPages(res.totalPages || 1);

        // Check follow state for each item if logged in
        if (currentUser) {
          items.forEach((item) => {
            const targetId = item.userId || (item as any)._id;
            if (targetId && targetId !== currentUser.userId) {
              followService
                .isFollowing(targetId)
                .then((fRes) => {
                  setFollowingMap((prev) => ({ ...prev, [targetId]: Boolean(fRes.isFollowing) }));
                })
                .catch(() => {});
            }
          });
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load list.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [userId, currentUser]
  );

  useEffect(() => {
    loadList(activeTab, 1, false);
  }, [activeTab, loadList]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.name?.toLowerCase().includes(q) || item.username?.toLowerCase().includes(q)
    );
  }, [list, search]);

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <HeaderBar title="Connections" onBack={() => router.back()} />

      {/* Tabs */}
      <View style={styles.tabs}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === "followers" }}
          onPress={() => setActiveTab("followers")}
          style={[styles.tab, activeTab === "followers" && styles.tabActive]}
        >
          <Text style={[styles.tabText, activeTab === "followers" && styles.tabTextActive]}>
            Followers
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === "following" }}
          onPress={() => setActiveTab("following")}
          style={[styles.tab, activeTab === "following" && styles.tabActive]}
        >
          <Text style={[styles.tabText, activeTab === "following" && styles.tabTextActive]}>
            Following
          </Text>
        </Pressable>
      </View>

      <View style={styles.searchWrap}>
        <AppInput
          label="Search"
          placeholder="Search by name or username"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading ? (
        <View style={styles.skeletonWrap}>
          <Skeleton height={64} borderRadius={BorderRadius.card} />
          <Skeleton height={64} borderRadius={BorderRadius.card} />
          <Skeleton height={64} borderRadius={BorderRadius.card} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <ErrorState
            title="Could not load connections"
            message={error}
            onAction={() => loadList(activeTab, 1, false)}
          />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item, index) => item.userId || (item as any)._id || `${index}`}
          contentContainerStyle={styles.listContent}
          onEndReached={() => {
            if (!loadingMore && page < totalPages) {
              setLoadingMore(true);
              loadList(activeTab, page + 1, true);
            }
          }}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <EmptyState
              title={`No ${activeTab} yet`}
              message={
                search.trim()
                  ? "No users match your search."
                  : activeTab === "followers"
                  ? "Followers will appear here."
                  : "Accounts followed will appear here."
              }
            />
          }
          renderItem={({ item }) => {
            const targetId = item.userId || (item as any)._id;
            const isSelf = currentUser?.userId === targetId;
            return (
              <View style={styles.row}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${item.name}`}
                  onPress={() => {
                    if (targetId) (router as any).push(`/provider/${targetId}`);
                  }}
                  style={styles.identity}
                >
                  <Avatar imageUrl={item.avatarUrl} name={item.name} size={44} />
                  <View style={styles.meta}>
                    <Text numberOfLines={1} style={styles.name}>
                      {item.name}
                    </Text>
                    {item.username ? (
                      <Text numberOfLines={1} style={styles.username}>
                        @{item.username}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
                {!isSelf && targetId ? (
                  <FollowButton
                    isFollowing={Boolean(followingMap[targetId])}
                    onChange={async (next) => {
                      if (next) {
                        const res = await followService.followUser(targetId);
                        setFollowingMap((prev) => ({ ...prev, [targetId]: res.followed }));
                        return res.followed;
                      }
                      const res = await followService.unfollowUser(targetId);
                      setFollowingMap((prev) => ({ ...prev, [targetId]: !res.unfollowed }));
                      return !res.unfollowed;
                    }}
                  />
                ) : (
                  <Feather name="user" size={18} color={Colors.textMuted} />
                )}
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabActive: {
    borderBottomColor: Colors.forestGreen,
  },
  tabText: {
    ...Typography.label,
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.forestGreen,
  },
  searchWrap: {
    padding: Spacing.three,
    paddingBottom: Spacing.one,
  },
  skeletonWrap: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    padding: Spacing.two,
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    flex: 1,
    minHeight: 44,
  },
  meta: {
    flex: 1,
  },
  name: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  username: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});
