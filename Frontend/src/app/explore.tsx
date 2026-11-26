import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { TouristBottomNav } from "@/components/TouristBottomNav";
import {
  AppButton,
  AppChip,
  Avatar,
  EmptyState,
  ErrorState,
  SectionHeader,
  Skeleton,
} from "@/components/ui";
import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";
import { useSelectedCountry } from "@/hooks/useSelectedCountry";
import { postService, type Post } from "@/services/postService";

const RECENT_SEARCHES_KEY = "averra_recent_searches";
const PAGE_LIMIT = 16;

type SearchUser = {
  _id: string;
  name: string;
  username?: string;
  avatarUrl?: string;
  role?: string;
  bio?: string;
};

export default function ExploreScreen() {
  const router = useRouter();
  const { country } = useSelectedCountry();

  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);

  const [permissionState, setPermissionState] = useState<
    "checking" | "granted" | "denied" | "blocked" | "gps_off"
  >("checking");
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const [posts, setPosts] = useState<Post[]>([]);
  const [nearbyGems, setNearbyGems] = useState<Post[]>([]);
  const [matchedUsers, setMatchedUsers] = useState<SearchUser[]>([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load recent searches
  useEffect(() => {
    SecureStore.getItemAsync(RECENT_SEARCHES_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setRecentSearches(parsed);
        }
      })
      .catch(() => {});
  }, []);

  const saveRecentSearch = useCallback(async (term: string) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    setRecentSearches((prev) => {
      const next = [cleaned, ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6);
      SecureStore.setItemAsync(RECENT_SEARCHES_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const fetchFallbackCountryFeed = useCallback(
    async (targetPage = 1, append = false) => {
      try {
        if (targetPage === 1 && !append) setLoading(true);
        setError("");
        const res = await postService.getPosts({
          country: country.name,
          page: targetPage,
          limit: PAGE_LIMIT,
        });
        setPosts((prev) => (append ? [...prev, ...(res.posts || [])] : res.posts || []));
        setPage(targetPage);
        setTotalPages(res.totalPages || 1);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load places.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [country.name]
  );

  const fetchNearbyFeed = useCallback(
    async (lat: number, lon: number, targetPage = 1, append = false) => {
      try {
        if (targetPage === 1 && !append) setLoading(true);
        setError("");
        if (targetPage === 1 && !append) {
          const [nearbyRes, gemsRes] = await Promise.all([
            postService.getNearbyPosts({
              latitude: lat,
              longitude: lon,
              maxDistance: 50000,
              page: 1,
              limit: PAGE_LIMIT,
            }),
            postService
              .getNearbyPosts({
                latitude: lat,
                longitude: lon,
                maxDistance: 50000,
                isHiddenGem: true,
                page: 1,
                limit: 10,
              })
              .catch(() => ({ posts: [] })),
          ]);
          setPosts(nearbyRes.posts || []);
          setNearbyGems(gemsRes.posts || []);
          setPage(1);
          setTotalPages(nearbyRes.totalPages || 1);
        } else {
          const nearbyRes = await postService.getNearbyPosts({
            latitude: lat,
            longitude: lon,
            maxDistance: 50000,
            page: targetPage,
            limit: PAGE_LIMIT,
          });
          setPosts((prev) => [...prev, ...(nearbyRes.posts || [])]);
          setPage(targetPage);
          setTotalPages(nearbyRes.totalPages || 1);
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load nearby locations.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    []
  );

  const requestLocationAndLoad = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        setPermissionState("gps_off");
        await fetchFallbackCountryFeed(1, false);
        return;
      }

      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== "granted") {
        setPermissionState(perm.canAskAgain === false ? "blocked" : "denied");
        await fetchFallbackCountryFeed(1, false);
        return;
      }

      setPermissionState("granted");
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const nextCoords = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };
      setCoords(nextCoords);
      await fetchNearbyFeed(nextCoords.latitude, nextCoords.longitude, 1, false);
    } catch {
      setPermissionState("gps_off");
      await fetchFallbackCountryFeed(1, false);
    }
  }, [fetchFallbackCountryFeed, fetchNearbyFeed]);

  useEffect(() => {
    requestLocationAndLoad();
  }, [requestLocationAndLoad]);

  const runSearch = useCallback(
    async (queryText: string) => {
      const trimmed = queryText.trim();
      if (!trimmed) {
        setMatchedUsers([]);
        if (coords) {
          fetchNearbyFeed(coords.latitude, coords.longitude, 1, false);
        } else {
          fetchFallbackCountryFeed(1, false);
        }
        return;
      }

      try {
        setLoading(true);
        setError("");
        const res = await postService.searchPosts({ query: trimmed, page: 1, limit: 24 });
        setPosts(res.posts || []);
        setMatchedUsers(res.users || []);
        setPage(1);
        setTotalPages(res.totalPages || 1);
        saveRecentSearch(trimmed);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Search failed. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [coords, fetchFallbackCountryFeed, fetchNearbyFeed, saveRecentSearch]
  );

  const handleQueryChange = (text: string) => {
    setSearchQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      runSearch(text);
    }, 300);
  };

  const clearSearch = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSearchQuery("");
    setMatchedUsers([]);
    if (coords) {
      fetchNearbyFeed(coords.latitude, coords.longitude, 1, false);
    } else {
      fetchFallbackCountryFeed(1, false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    if (searchQuery.trim()) {
      runSearch(searchQuery);
      setRefreshing(false);
      return;
    }
    if (coords) {
      fetchNearbyFeed(coords.latitude, coords.longitude, 1, false);
    } else {
      requestLocationAndLoad();
    }
  }, [searchQuery, coords, runSearch, fetchNearbyFeed, requestLocationAndLoad]);

  const onEndReached = useCallback(() => {
    if (loading || loadingMore || page >= totalPages || searchQuery.trim()) return;
    setLoadingMore(true);
    if (coords) {
      fetchNearbyFeed(coords.latitude, coords.longitude, page + 1, true);
    } else {
      fetchFallbackCountryFeed(page + 1, true);
    }
  }, [loading, loadingMore, page, totalPages, searchQuery, coords, fetchNearbyFeed, fetchFallbackCountryFeed]);

  const listHeader = useMemo(() => {
    const isSearching = searchQuery.trim().length > 0;
    return (
      <View style={styles.headerBlock}>
        {/* Recent searches */}
        {!isSearching && searchFocused && recentSearches.length > 0 ? (
          <View style={styles.recentSection}>
            <SectionHeader title="Recent searches" />
            <View style={styles.recentChips}>
              {recentSearches.map((term) => (
                <AppChip
                  key={term}
                  label={term}
                  onPress={() => {
                    setSearchQuery(term);
                    runSearch(term);
                  }}
                />
              ))}
            </View>
          </View>
        ) : null}

        {/* Location permission banner if not granted */}
        {!isSearching && permissionState !== "granted" && permissionState !== "checking" ? (
          <View style={styles.permissionBanner}>
            <View style={styles.permissionTextWrap}>
              <Text style={styles.permissionTitle}>
                {permissionState === "gps_off"
                  ? "Turn on GPS for nearby gems"
                  : "Enable location for nearby discoveries"}
              </Text>
              <Text style={styles.permissionSub}>
                Showing popular places in {country.name} instead.
              </Text>
            </View>
            <AppButton
              fullWidth={false}
              size="small"
              variant="secondary"
              label={permissionState === "denied" ? "Allow" : "Open settings"}
              onPress={() => {
                if (permissionState === "denied") {
                  requestLocationAndLoad();
                } else {
                  Linking.openSettings().catch(() => {});
                }
              }}
            />
          </View>
        ) : null}

        {/* Matching Users during search */}
        {isSearching && matchedUsers.length > 0 ? (
          <View style={styles.usersSection}>
            <SectionHeader title="Explorers & Guides" />
            <FlatList
              horizontal
              data={matchedUsers}
              keyExtractor={(u) => u._id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.usersList}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`View profile of ${item.name}`}
                  onPress={() => (router as any).push(`/provider/${item._id}`)}
                  style={({ pressed }) => [styles.userCard, pressed && styles.pressed]}
                >
                  <Avatar imageUrl={item.avatarUrl} name={item.name} size={44} />
                  <Text numberOfLines={1} style={styles.userName}>
                    {item.name}
                  </Text>
                  {item.username ? (
                    <Text numberOfLines={1} style={styles.userHandle}>
                      @{item.username}
                    </Text>
                  ) : null}
                </Pressable>
              )}
            />
          </View>
        ) : null}

        {/* Nearby Hidden Gems */}
        {!isSearching && nearbyGems.length > 0 ? (
          <View style={styles.gemsSection}>
            <SectionHeader title="Nearby Hidden Gems" />
            <FlatList
              horizontal
              data={nearbyGems}
              keyExtractor={(item) => item._id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.usersList}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  onPress={() => (router as any).push(`/post/${item._id}`)}
                  style={({ pressed }) => [styles.gemStripCard, pressed && styles.pressed]}
                >
                  <Image
                    source={item.images?.[0]?.url || item.images?.[0]?.thumbnailUrl}
                    style={styles.gemStripImg}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                  <View style={styles.gemStripOverlay}>
                    <AppChip label="Hidden Gem" />
                    <Text numberOfLines={1} style={styles.gemStripTitle}>
                      {item.title}
                    </Text>
                    {typeof item.distanceKm === "number" ? (
                      <Text style={styles.gemStripDist}>{item.distanceKm.toFixed(1)} km away</Text>
                    ) : null}
                  </View>
                </Pressable>
              )}
            />
          </View>
        ) : null}

        <SectionHeader
          title={
            isSearching
              ? `Search results (${posts.length})`
              : coords
              ? "Nearby Locations"
              : `Popular in ${country.name}`
          }
        />
      </View>
    );
  }, [
    searchQuery,
    searchFocused,
    recentSearches,
    permissionState,
    country.name,
    matchedUsers,
    nearbyGems,
    posts.length,
    coords,
    runSearch,
    requestLocationAndLoad,
    router,
  ]);

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      {/* Top Bar: Search on left, Logo on right */}
      <View style={styles.topBar}>
        <View style={styles.searchBox}>
          <Feather name="search" size={18} color={Colors.icon} />
          <TextInput
            accessibilityLabel="Search places, posts, or people"
            style={styles.searchInput}
            placeholder="Search places, posts, people..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={handleQueryChange}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            onSubmitEditing={() => runSearch(searchQuery)}
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={clearSearch}
              style={styles.clearBtn}
            >
              <Feather name="x" size={18} color={Colors.icon} />
            </Pressable>
          ) : null}
        </View>
        <Image
          source={require("../../assets/images/averra-mascot.png")}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="AVERRA logo"
        />
      </View>

      {loading ? (
        <View style={styles.skeletonGrid}>
          <View style={styles.skeletonRow}>
            <Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} />
            <Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} />
          </View>
          <View style={styles.skeletonRow}>
            <Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} />
            <Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} />
          </View>
        </View>
      ) : error ? (
        <View style={styles.centerState}>
          <ErrorState title="Could not load Explore" message={error} onAction={onRefresh} />
        </View>
      ) : (
        <FlatList
          data={posts}
          numColumns={2}
          keyExtractor={(item) => item._id}
          ListHeaderComponent={listHeader}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.forestGreen}
              colors={[Colors.forestGreen]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="No results"
              message={
                searchQuery.trim()
                  ? `No places or explorers matched "${searchQuery.trim()}".`
                  : "No locations found nearby yet."
              }
              actionLabel={searchQuery.trim() ? "Clear search" : undefined}
              onAction={searchQuery.trim() ? clearSearch : undefined}
            />
          }
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <Skeleton height={140} borderRadius={BorderRadius.card} />
              </View>
            ) : undefined
          }
          renderItem={({ item, index }) => {
            const tall = index % 3 === 0;
            const imageUrl = item.images?.[0]?.url || item.images?.[0]?.thumbnailUrl;
            const locationLabel =
              item.locationName || item.destinationName || item.countryName || "Hidden spot";
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={() => (router as any).push(`/post/${item._id}`)}
                style={({ pressed }) => [styles.gridCard, pressed && styles.pressed]}
              >
                <View style={[styles.gridImageWrap, { height: tall ? 168 : 136 }]}>
                  {imageUrl ? (
                    <Image
                      source={imageUrl}
                      style={styles.gridImage}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                      transition={150}
                    />
                  ) : (
                    <View style={styles.gridFallback}>
                      <Feather name="image" size={24} color={Colors.icon} />
                    </View>
                  )}
                  {item.isHiddenGem ? (
                    <View style={styles.gemBadge}>
                      <Feather name="award" size={11} color={Colors.textOnDark} />
                      <Text style={styles.gemBadgeText}>Gem</Text>
                    </View>
                  ) : null}
                  {typeof item.distanceKm === "number" ? (
                    <View style={styles.distancePill}>
                      <Text style={styles.distanceText}>{item.distanceKm.toFixed(1)} km</Text>
                    </View>
                  ) : null}
                </View>
                <View style={styles.gridBody}>
                  <Text numberOfLines={2} style={styles.gridTitle}>
                    {item.title}
                  </Text>
                  <View style={styles.gridMeta}>
                    <Feather name="map-pin" size={12} color={Colors.icon} />
                    <Text numberOfLines={1} style={styles.gridLocation}>
                      {locationLabel}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          }}
        />
      )}

      <TouristBottomNav activeTab="explore" />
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
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.two,
    minHeight: 44,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    paddingVertical: Spacing.one,
  },
  clearBtn: {
    minWidth: 36,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 34,
    height: 34,
  },
  skeletonGrid: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  skeletonRow: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  centerState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  gridContent: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.two,
  },
  headerBlock: {
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  recentSection: {
    gap: Spacing.one,
  },
  recentChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.one,
  },
  permissionBanner: {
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
  permissionTextWrap: {
    flex: 1,
    gap: 2,
  },
  permissionTitle: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  permissionSub: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  usersSection: {
    gap: Spacing.one,
  },
  usersList: {
    gap: Spacing.two,
    paddingRight: Spacing.two,
  },
  userCard: {
    width: 108,
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    padding: Spacing.two,
  },
  userName: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: "700",
  },
  userHandle: {
    ...Typography.caption,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  gemsSection: {
    gap: Spacing.one,
  },
  gemStripCard: {
    width: 210,
    height: 132,
    borderRadius: BorderRadius.card,
    overflow: "hidden",
    backgroundColor: Colors.deepForest,
    ...Shadow.light,
  },
  gemStripImg: {
    width: "100%",
    height: "100%",
  },
  gemStripOverlay: {
    position: "absolute",
    inset: 0,
    justifyContent: "flex-end",
    padding: Spacing.two,
    backgroundColor: "rgba(18, 53, 36, 0.45)",
    gap: 4,
  },
  gemStripTitle: {
    ...Typography.label,
    color: Colors.textOnDark,
  },
  gemStripDist: {
    ...Typography.caption,
    color: Colors.warmCream,
  },
  gridRow: {
    gap: Spacing.two,
  },
  gridCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    ...Shadow.light,
  },
  gridImageWrap: {
    width: "100%",
    position: "relative",
    backgroundColor: Colors.surfaceMuted,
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
  gemBadge: {
    position: "absolute",
    top: Spacing.one,
    left: Spacing.one,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.deepForest,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
  },
  gemBadgeText: {
    ...Typography.caption,
    fontSize: 10,
    color: Colors.textOnDark,
    fontWeight: "700",
  },
  distancePill: {
    position: "absolute",
    bottom: Spacing.one,
    right: Spacing.one,
    backgroundColor: Colors.surface,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  distanceText: {
    ...Typography.caption,
    fontSize: 10,
    color: Colors.textPrimary,
    fontWeight: "700",
  },
  gridBody: {
    padding: Spacing.two,
    gap: 4,
  },
  gridTitle: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  gridMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  gridLocation: {
    ...Typography.caption,
    color: Colors.textSecondary,
    flex: 1,
  },
  footerLoader: {
    paddingTop: Spacing.two,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
