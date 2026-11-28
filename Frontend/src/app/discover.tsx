import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, Pressable, RefreshControl, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DiscoverHeader } from "@/components/discover/DiscoverHeader";
import { TouristBottomNav } from "@/components/TouristBottomNav";
import { CountryPickerSheet, EmptyState, ErrorState, PostCard, Skeleton, Toast, type CountryOption } from "@/components/ui";
import { BorderRadius, Colors } from "@/constants/theme";
import { useSelectedCountry } from "@/hooks/useSelectedCountry";
import { collectionService } from "@/services/collectionService";
import { destinationService, type Destination, type FeaturedBanner } from "@/services/destinationService";
import { postService, type Post } from "@/services/postService";
import { BANNER_HEIGHT, discoverStyles as styles } from "@/styles/discover.styles";
import { mapPostToCard } from "@/utils/postMappers";

const PAGE_LIMIT = 15;
const FALLBACK_COUNTRIES: CountryOption[] = [{ code: "IN", name: "India", flagUrl: "https://flagcdn.com/w80/in.png" }];

export default function DiscoverScreen() {
  const router = useRouter();
  const { country, setCountry, hydrated } = useSelectedCountry();
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [countrySheetVisible, setCountrySheetVisible] = useState(false);
  const [banners, setBanners] = useState<FeaturedBanner[]>([]);
  const [bannerIndex, setBannerIndex] = useState(0);
  const bannerListRef = useRef<FlatList<FeaturedBanner>>(null);
  const [hiddenGems, setHiddenGems] = useState<Post[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: "success" | "error" | "info" }>({
    visible: false, message: "", type: "info",
  });

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ visible: true, message, type });
  }, []);

  useEffect(() => {
    destinationService.getCountries()
      .then((list) => {
        const filtered = Array.isArray(list) ? list.filter((c) => c.locationCount === undefined || c.locationCount >= 3) : [];
        setCountries(filtered.length > 0 ? filtered : FALLBACK_COUNTRIES);
      })
      .catch(() => setCountries(FALLBACK_COUNTRIES));
  }, []);

  const loadCountryFeed = useCallback(async (targetPage = 1, append = false) => {
    try {
      if (targetPage === 1 && !append) setLoading(true);
      setError("");
      if (targetPage === 1) {
        const [bannerRes, gemsRes, destRes, feedRes] = await Promise.all([
          destinationService.getFeaturedBanners(country.name).catch(() => []),
          postService.getPosts({ country: country.name, isHiddenGem: true, page: 1, limit: 10 }).catch(() => ({ posts: [] })),
          destinationService.list({ country: country.name }).catch(() => []),
          postService.getPosts({ country: country.name, page: 1, limit: PAGE_LIMIT }),
        ]);
        setBanners(Array.isArray(bannerRes) ? bannerRes : []);
        setBannerIndex(0);
        setHiddenGems(gemsRes.posts || []);
        setDestinations(Array.isArray(destRes) ? destRes : []);
        setPosts(feedRes.posts || []);
        setPage(1);
        setTotalPages(feedRes.totalPages || 1);
      } else {
        const feedRes = await postService.getPosts({ country: country.name, page: targetPage, limit: PAGE_LIMIT });
        setPosts((prev) => [...prev, ...(feedRes.posts || [])]);
        setPage(targetPage);
        setTotalPages(feedRes.totalPages || 1);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to load destinations. Please try again.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  }, [country.name]);

  useEffect(() => { if (hydrated) loadCountryFeed(1, false); }, [hydrated, loadCountryFeed]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setBannerIndex((prev) => {
        const next = (prev + 1) % banners.length;
        bannerListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const handleToggleLike = useCallback(async (postId: string) => {
    const wasLiked = Boolean(likedIds[postId]);
    setLikedIds((prev) => ({ ...prev, [postId]: !wasLiked }));
    try {
      const res = await postService.toggleLike(postId);
      setLikedIds((prev) => ({ ...prev, [postId]: res.liked }));
    } catch {
      setLikedIds((prev) => ({ ...prev, [postId]: wasLiked }));
      showToast("Could not update like.", "error");
    }
  }, [likedIds, showToast]);

  const handleToggleSave = useCallback(async (postId: string) => {
    const wasSaved = Boolean(savedIds[postId]);
    setSavedIds((prev) => ({ ...prev, [postId]: !wasSaved }));
    try {
      const cols = await collectionService.getCollections();
      let targetColId = cols.collections?.[0]?._id;
      if (!targetColId) targetColId = (await collectionService.createCollection({ name: "All Saved", isPublic: false })).collection._id;
      const res = await collectionService.toggleBookmark({ collectionId: targetColId, targetType: "post", targetId: postId });
      setSavedIds((prev) => ({ ...prev, [postId]: res.bookmarked }));
      showToast(res.bookmarked ? "Saved to collection" : "Removed from saved", "success");
    } catch {
      setSavedIds((prev) => ({ ...prev, [postId]: wasSaved }));
      showToast("Could not save post.", "error");
    }
  }, [savedIds, showToast]);

  const onBannerScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIdx = Math.round(e.nativeEvent.contentOffset.y / BANNER_HEIGHT);
    if (nextIdx >= 0 && nextIdx < banners.length) setBannerIndex(nextIdx);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.topBar}>
        <Image source={require("../../assets/images/averra-mascot.png")} style={styles.logo} contentFit="contain" accessibilityLabel="AVERRA logo" />
        <Pressable accessibilityRole="button" accessibilityLabel={`Selected country ${country.name}. Tap to change.`} onPress={() => setCountrySheetVisible(true)} style={({ pressed }) => [styles.countryChip, pressed && styles.pressed]}>
          {country.flagUrl ? <Image source={country.flagUrl} style={styles.countryFlag} contentFit="cover" /> : null}
          <Text numberOfLines={1} style={styles.countryText}>{country.name}</Text>
          <Feather name="chevron-down" size={16} color={Colors.textPrimary} />
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.skeletonContainer}>
          <Skeleton height={BANNER_HEIGHT} borderRadius={BorderRadius.card} />
          <Skeleton height={24} width="55%" />
          <Skeleton height={240} borderRadius={BorderRadius.card} />
          <Skeleton height={240} borderRadius={BorderRadius.card} />
        </View>
      ) : error ? (
        <View style={styles.centerState}><ErrorState title="Could not load feed" message={error} onAction={() => loadCountryFeed(1, false)} /></View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item._id}
          ListHeaderComponent={
            <DiscoverHeader
              countryName={country.name} banners={banners} bannerIndex={bannerIndex} bannerListRef={bannerListRef}
              onBannerScrollEnd={onBannerScrollEnd} hiddenGems={hiddenGems} destinations={destinations}
              likedIds={likedIds} savedIds={savedIds} onToggleLike={handleToggleLike} onToggleSave={handleToggleSave}
              onOpenPost={(id) => (router as any).push(`/post/${id}`)} onOpenLocation={(id) => (router as any).push(`/location/${id}`)}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.feedCardWrap}>
              <PostCard post={mapPostToCard(item, likedIds, savedIds)} onPress={() => (router as any).push(`/post/${item._id}`)} onToggleLike={() => handleToggleLike(item._id)} onToggleSave={() => handleToggleSave(item._id)} />
            </View>
          )}
          ListEmptyComponent={<EmptyState title={`No places yet in ${country.name}. Be the first to share one`} message="Share a hidden gem or travel spot to inspire fellow explorers." actionLabel="Create Post" onAction={() => (router as any).push("/create")} />}
          ListFooterComponent={loadingMore ? <View style={styles.footerLoader}><Skeleton height={160} borderRadius={BorderRadius.card} /></View> : undefined}
          contentContainerStyle={styles.feedContent}
          onEndReached={() => { if (!loading && !loadingMore && page < totalPages) { setLoadingMore(true); loadCountryFeed(page + 1, true); } }}
          onEndReachedThreshold={0.4}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadCountryFeed(1, false); }} tintColor={Colors.forestGreen} colors={[Colors.forestGreen]} />}
        />
      )}

      <CountryPickerSheet visible={countrySheetVisible} countries={countries} selectedCode={country.code} onClose={() => setCountrySheetVisible(false)} onSelect={setCountry} />
      <Toast visible={toast.visible} message={toast.message} variant={toast.type} onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))} />
      <TouristBottomNav activeTab="home" />
    </SafeAreaView>
  );
}
