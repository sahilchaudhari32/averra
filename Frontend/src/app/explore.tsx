import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, Pressable, RefreshControl, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ExploreGridCard } from "@/components/explore/ExploreGridCard";
import { ExploreHeader, type SearchUser } from "@/components/explore/ExploreHeader";
import { TouristBottomNav } from "@/components/TouristBottomNav";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { BorderRadius, Colors } from "@/constants/theme";
import { useSelectedCountry } from "@/hooks/useSelectedCountry";
import { postService, type Post } from "@/services/postService";
import { exploreStyles as styles } from "@/styles/explore.styles";

const RECENT_SEARCHES_KEY = "averra_recent_searches";
const PAGE_LIMIT = 16;

export default function ExploreScreen() {
  const router = useRouter();
  const { country } = useSelectedCountry();
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [permissionState, setPermissionState] = useState<"checking" | "granted" | "denied" | "blocked" | "gps_off">("checking");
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

  useEffect(() => {
    SecureStore.getItemAsync(RECENT_SEARCHES_KEY)
      .then((raw) => { if (raw) { const p = JSON.parse(raw); if (Array.isArray(p)) setRecentSearches(p); } })
      .catch(() => {});
  }, []);

  const saveRecentSearch = useCallback((term: string) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    setRecentSearches((prev) => {
      const next = [cleaned, ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6);
      SecureStore.setItemAsync(RECENT_SEARCHES_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const fetchFallbackCountryFeed = useCallback(async (targetPage = 1, append = false) => {
    try {
      if (targetPage === 1 && !append) setLoading(true);
      setError("");
      const res = await postService.getPosts({ country: country.name, page: targetPage, limit: PAGE_LIMIT });
      setPosts((prev) => (append ? [...prev, ...(res.posts || [])] : res.posts || []));
      setPage(targetPage);
      setTotalPages(res.totalPages || 1);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load places.");
    } finally {
      setLoading(false); setLoadingMore(false); setRefreshing(false);
    }
  }, [country.name]);

  const fetchNearbyFeed = useCallback(async (lat: number, lon: number, targetPage = 1, append = false) => {
    try {
      if (targetPage === 1 && !append) setLoading(true);
      setError("");
      if (targetPage === 1 && !append) {
        const [nearbyRes, gemsRes] = await Promise.all([
          postService.getNearbyPosts({ latitude: lat, longitude: lon, maxDistance: 50000, page: 1, limit: PAGE_LIMIT }),
          postService.getNearbyPosts({ latitude: lat, longitude: lon, maxDistance: 50000, isHiddenGem: true, page: 1, limit: 10 }).catch(() => ({ posts: [] })),
        ]);
        setPosts(nearbyRes.posts || []); setNearbyGems(gemsRes.posts || []);
        setPage(1); setTotalPages(nearbyRes.totalPages || 1);
      } else {
        const nearbyRes = await postService.getNearbyPosts({ latitude: lat, longitude: lon, maxDistance: 50000, page: targetPage, limit: PAGE_LIMIT });
        setPosts((prev) => [...prev, ...(nearbyRes.posts || [])]);
        setPage(targetPage); setTotalPages(nearbyRes.totalPages || 1);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load nearby locations.");
    } finally {
      setLoading(false); setLoadingMore(false); setRefreshing(false);
    }
  }, []);

  const requestLocationAndLoad = useCallback(async () => {
    setLoading(true); setError("");
    try {
      if (!(await Location.hasServicesEnabledAsync())) { setPermissionState("gps_off"); await fetchFallbackCountryFeed(1, false); return; }
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== "granted") { setPermissionState(perm.canAskAgain === false ? "blocked" : "denied"); await fetchFallbackCountryFeed(1, false); return; }
      setPermissionState("granted");
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const next = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      setCoords(next);
      await fetchNearbyFeed(next.latitude, next.longitude, 1, false);
    } catch {
      setPermissionState("gps_off");
      await fetchFallbackCountryFeed(1, false);
    }
  }, [fetchFallbackCountryFeed, fetchNearbyFeed]);

  useEffect(() => { requestLocationAndLoad(); }, [requestLocationAndLoad]);

  const runSearch = useCallback(async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) {
      setMatchedUsers([]);
      if (coords) fetchNearbyFeed(coords.latitude, coords.longitude, 1, false);
      else fetchFallbackCountryFeed(1, false);
      return;
    }
    try {
      setLoading(true); setError("");
      const res = await postService.searchPosts({ query: trimmed, page: 1, limit: 24 });
      setPosts(res.posts || []); setMatchedUsers(res.users || []);
      setPage(1); setTotalPages(res.totalPages || 1);
      saveRecentSearch(trimmed);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Search failed. Please try again.");
    } finally { setLoading(false); }
  }, [coords, fetchFallbackCountryFeed, fetchNearbyFeed, saveRecentSearch]);

  const handleQueryChange = (text: string) => {
    setSearchQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(text), 300);
  };

  const clearSearch = () => { if (debounceRef.current) clearTimeout(debounceRef.current); setSearchQuery(""); runSearch(""); };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    if (searchQuery.trim()) { runSearch(searchQuery); setRefreshing(false); return; }
    if (coords) fetchNearbyFeed(coords.latitude, coords.longitude, 1, false);
    else requestLocationAndLoad();
  }, [searchQuery, coords, runSearch, fetchNearbyFeed, requestLocationAndLoad]);

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.topBar}>
        <View style={styles.searchBox}>
          <Feather name="search" size={18} color={Colors.icon} />
          <TextInput
            accessibilityLabel="Search places, posts, or people" style={styles.searchInput} placeholder="Search places, posts, people..."
            placeholderTextColor={Colors.textMuted} value={searchQuery} onChangeText={handleQueryChange}
            onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)} onSubmitEditing={() => runSearch(searchQuery)} returnKeyType="search"
          />
          {searchQuery.length > 0 ? <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={clearSearch} style={styles.clearBtn}><Feather name="x" size={18} color={Colors.icon} /></Pressable> : null}
        </View>
        <Image source={require("../../assets/images/averra-mascot.png")} style={styles.logo} contentFit="contain" accessibilityLabel="AVERRA logo" />
      </View>

      {loading ? (
        <View style={styles.skeletonGrid}>
          <View style={styles.skeletonRow}><Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} /><Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} /></View>
          <View style={styles.skeletonRow}><Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} /><Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} /></View>
        </View>
      ) : error ? (
        <View style={styles.centerState}><ErrorState title="Could not load Explore" message={error} onAction={onRefresh} /></View>
      ) : (
        <FlatList
          data={posts} numColumns={2} keyExtractor={(item) => item._id} columnWrapperStyle={styles.gridRow} contentContainerStyle={styles.gridContent}
          ListHeaderComponent={
            <ExploreHeader
              isSearching={searchQuery.trim().length > 0} searchFocused={searchFocused} recentSearches={recentSearches}
              permissionState={permissionState} countryName={country.name} matchedUsers={matchedUsers} nearbyGems={nearbyGems}
              postsCount={posts.length} hasCoords={Boolean(coords)}
              onSelectRecent={(t) => { setSearchQuery(t); runSearch(t); }} onRetryLocation={requestLocationAndLoad}
              onOpenUser={(id) => (router as any).push(`/provider/${id}`)} onOpenPost={(id) => (router as any).push(`/post/${id}`)}
            />
          }
          renderItem={({ item, index }) => <ExploreGridCard item={item} index={index} onPress={() => (router as any).push(`/post/${item._id}`)} />}
          ListEmptyComponent={<EmptyState title="No results" message={searchQuery.trim() ? `No places or explorers matched "${searchQuery.trim()}".` : "No locations found nearby yet."} actionLabel={searchQuery.trim() ? "Clear search" : undefined} onAction={searchQuery.trim() ? clearSearch : undefined} />}
          ListFooterComponent={loadingMore ? <View style={styles.footerLoader}><Skeleton height={140} borderRadius={BorderRadius.card} /></View> : undefined}
          onEndReached={() => { if (!loading && !loadingMore && page < totalPages && !searchQuery.trim()) { setLoadingMore(true); coords ? fetchNearbyFeed(coords.latitude, coords.longitude, page + 1, true) : fetchFallbackCountryFeed(page + 1, true); } }}
          onEndReachedThreshold={0.4}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.forestGreen} colors={[Colors.forestGreen]} />}
        />
      )}
      <TouristBottomNav activeTab="explore" />
    </SafeAreaView>
  );
}
