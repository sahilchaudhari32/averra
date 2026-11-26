import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { TouristBottomNav } from "@/components/TouristBottomNav";
import {
  AppChip,
  CountryPickerSheet,
  EmptyState,
  ErrorState,
  PostCard,
  SectionHeader,
  Skeleton,
  Toast,
  type CountryOption,
  type PostCardData,
} from "@/components/ui";
import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";
import { useSelectedCountry } from "@/hooks/useSelectedCountry";
import { collectionService } from "@/services/collectionService";
import {
  destinationService,
  type Destination,
  type FeaturedBanner,
} from "@/services/destinationService";
import { postService, type Post } from "@/services/postService";

const BANNER_HEIGHT = 184;
const PAGE_LIMIT = 15;

function mapPostToCard(post: Post, likedIds: Record<string, boolean>, savedIds: Record<string, boolean>): PostCardData {
  const authorObj = typeof post.authorId === "object" ? post.authorId : post.author;
  return {
    id: post._id,
    title: post.title,
    location: post.locationName || post.destinationName || post.countryName || "Unknown location",
    imageUrl: post.images?.[0]?.url || post.images?.[0]?.thumbnailUrl,
    rating: typeof post.ratingAverage === "number" && post.ratingAverage > 0 ? post.ratingAverage : undefined,
    provider: authorObj
      ? { name: authorObj.name || "Explorer", avatarUrl: authorObj.avatarUrl }
      : undefined,
    isHiddenGem: Boolean(post.isHiddenGem),
    liked: Boolean(likedIds[post._id]),
    saved: Boolean(savedIds[post._id]),
  };
}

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
    visible: false,
    message: "",
    type: "info",
  });

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ visible: true, message, type });
  }, []);

  // Load country options once
  useEffect(() => {
    destinationService
      .getCountries()
      .then((list) => {
        const filtered = Array.isArray(list)
          ? list.filter((c) => c.locationCount === undefined || c.locationCount >= 3)
          : [];
        if (filtered.length > 0) {
          setCountries(filtered);
        } else {
          setCountries([{ code: "IN", name: "India", flagUrl: "https://flagcdn.com/w80/in.png" }]);
        }
      })
      .catch(() => {
        setCountries([{ code: "IN", name: "India", flagUrl: "https://flagcdn.com/w80/in.png" }]);
      });
  }, []);

  const loadCountryFeed = useCallback(
    async (targetPage = 1, append = false) => {
      try {
        if (targetPage === 1 && !append) {
          setLoading(true);
        }
        setError("");

        if (targetPage === 1) {
          const [bannerRes, gemsRes, destRes, feedRes] = await Promise.all([
            destinationService.getFeaturedBanners(country.name).catch(() => []),
            postService
              .getPosts({ country: country.name, isHiddenGem: true, page: 1, limit: 10 })
              .catch(() => ({ posts: [], total: 0, totalPages: 1, page: 1, limit: 10 })),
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
          const feedRes = await postService.getPosts({
            country: country.name,
            page: targetPage,
            limit: PAGE_LIMIT,
          });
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
    },
    [country.name]
  );

  useEffect(() => {
    if (hydrated) {
      loadCountryFeed(1, false);
    }
  }, [hydrated, loadCountryFeed]);

  // Auto-advance vertical promo carousel every 4s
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

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadCountryFeed(1, false);
  }, [loadCountryFeed]);

  const onEndReached = useCallback(() => {
    if (loading || loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    loadCountryFeed(page + 1, true);
  }, [loading, loadingMore, page, totalPages, loadCountryFeed]);

  const handleToggleLike = useCallback(
    async (postId: string) => {
      const wasLiked = Boolean(likedIds[postId]);
      setLikedIds((prev) => ({ ...prev, [postId]: !wasLiked }));
      try {
        const res = await postService.toggleLike(postId);
        setLikedIds((prev) => ({ ...prev, [postId]: res.liked }));
      } catch {
        setLikedIds((prev) => ({ ...prev, [postId]: wasLiked }));
        showToast("Could not update like.", "error");
      }
    },
    [likedIds, showToast]
  );

  const handleToggleSave = useCallback(
    async (postId: string) => {
      const wasSaved = Boolean(savedIds[postId]);
      setSavedIds((prev) => ({ ...prev, [postId]: !wasSaved }));
      try {
        const cols = await collectionService.getCollections();
        let targetColId = cols.collections?.[0]?._id;
        if (!targetColId) {
          const created = await collectionService.createCollection({ name: "All Saved", isPublic: false });
          targetColId = created.collection._id;
        }
        const res = await collectionService.toggleBookmark({
          collectionId: targetColId,
          targetType: "post",
          targetId: postId,
        });
        setSavedIds((prev) => ({ ...prev, [postId]: res.bookmarked }));
        showToast(res.bookmarked ? "Saved to collection" : "Removed from saved", "success");
      } catch {
        setSavedIds((prev) => ({ ...prev, [postId]: wasSaved }));
        showToast("Could not save post.", "error");
      }
    },
    [savedIds, showToast]
  );

  const onBannerScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    const nextIdx = Math.round(offsetY / BANNER_HEIGHT);
    if (nextIdx >= 0 && nextIdx < banners.length) {
      setBannerIndex(nextIdx);
    }
  };

  const renderHeader = useMemo(() => {
    return (
      <View style={styles.listHeader}>
        {/* 1. Vertical-sliding promo carousel */}
        {banners.length > 0 ? (
          <View style={styles.carouselWrapper}>
            <FlatList
              ref={bannerListRef}
              data={banners}
              keyExtractor={(item) => item.id}
              pagingEnabled
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
              onMomentumScrollEnd={onBannerScrollEnd}
              getItemLayout={(_, index) => ({
                length: BANNER_HEIGHT,
                offset: BANNER_HEIGHT * index,
                index,
              })}
              style={styles.carouselList}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  onPress={() => {
                    if (item.destinationId) {
                      (router as any).push(`/location/${item.destinationId}`);
                    }
                  }}
                  style={styles.bannerCard}
                >
                  {item.imageUrl ? (
                    <Image
                      source={item.imageUrl}
                      style={styles.bannerImage}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                      transition={200}
                    />
                  ) : null}
                  <View style={styles.bannerOverlay}>
                    <View style={styles.bannerTopRow}>
                      {item.isSponsored ? (
                        <View style={styles.sponsoredBadge}>
                          <Text style={styles.sponsoredText}>
                            {item.sponsoredLabel || "Sponsored"}
                          </Text>
                        </View>
                      ) : item.tag ? (
                        <AppChip label={item.tag} />
                      ) : (
                        <View />
                      )}
                    </View>
                    <Text numberOfLines={1} style={styles.bannerTitle}>
                      {item.title}
                    </Text>
                    {item.subtitle ? (
                      <Text numberOfLines={2} style={styles.bannerSubtitle}>
                        {item.subtitle}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
              )}
            />
            {banners.length > 1 ? (
              <View style={styles.dotsColumn}>
                {banners.map((b, idx) => (
                  <View
                    key={b.id}
                    style={[styles.dot, idx === bannerIndex && styles.dotActive]}
                  />
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        {/* 2. Hidden Gems horizontal list */}
        {hiddenGems.length > 0 ? (
          <View style={styles.sectionBlock}>
            <SectionHeader title={`Hidden Gems in ${country.name}`} />
            <FlatList
              horizontal
              data={hiddenGems}
              keyExtractor={(item) => item._id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              renderItem={({ item }) => (
                <View style={styles.horizontalCardWrap}>
                  <PostCard
                    post={mapPostToCard(item, likedIds, savedIds)}
                    onPress={() => (router as any).push(`/post/${item._id}`)}
                    onToggleLike={() => handleToggleLike(item._id)}
                    onToggleSave={() => handleToggleSave(item._id)}
                  />
                </View>
              )}
            />
          </View>
        ) : null}

        {/* 3. Popular Destinations with transparent ranking */}
        {destinations.length > 0 ? (
          <View style={styles.sectionBlock}>
            <SectionHeader title={`Popular Destinations in ${country.name}`} />
            <FlatList
              horizontal
              data={destinations}
              keyExtractor={(item) => item._id || item.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              renderItem={({ item, index }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${item.name}`}
                  onPress={() => (router as any).push(`/location/${item.id || item._id}`)}
                  style={({ pressed }) => [styles.destCard, pressed && styles.pressed]}
                >
                  {item.heroImage ? (
                    <Image
                      source={item.heroImage}
                      style={styles.destImage}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                      transition={150}
                    />
                  ) : (
                    <View style={[styles.destImage, { alignItems: "center", justifyContent: "center", backgroundColor: Colors.deepForest }]}>
                      <Feather name="map-pin" size={28} color={Colors.warmCream} />
                    </View>
                  )}
                  <View style={styles.destBody}>
                    <View style={styles.destRankRow}>
                      <AppChip label={`#${index + 1}`} />
                      {item.rankingLabel ? (
                        <Text numberOfLines={1} style={styles.destRankLabel}>
                          {item.rankingLabel}
                        </Text>
                      ) : null}
                    </View>
                    <Text numberOfLines={1} style={styles.destTitle}>
                      {item.name}
                    </Text>
                    <Text numberOfLines={2} style={styles.destDesc}>
                      {item.shortDescription}
                    </Text>
                  </View>
                </Pressable>
              )}
            />
          </View>
        ) : null}

        {/* 4. All Travel Locations Header */}
        <View style={styles.feedHeadingWrap}>
          <SectionHeader title={`All Travel Locations in ${country.name}`} />
        </View>
      </View>
    );
  }, [
    banners,
    bannerIndex,
    hiddenGems,
    destinations,
    country.name,
    likedIds,
    savedIds,
    handleToggleLike,
    handleToggleSave,
    router,
  ]);

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      {/* Top Bar: Logo only on left, Country chip on right */}
      <View style={styles.topBar}>
        <Image
          source={require("../../assets/images/averra-mascot.png")}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="AVERRA logo"
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Selected country ${country.name}. Tap to change.`}
          onPress={() => setCountrySheetVisible(true)}
          style={({ pressed }) => [styles.countryChip, pressed && styles.pressed]}
        >
          {country.flagUrl ? (
            <Image source={country.flagUrl} style={styles.countryFlag} contentFit="cover" />
          ) : null}
          <Text numberOfLines={1} style={styles.countryText}>
            {country.name}
          </Text>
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
        <View style={styles.centerState}>
          <ErrorState
            title="Could not load feed"
            message={error}
            onAction={() => loadCountryFeed(1, false)}
          />
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item._id}
          ListHeaderComponent={renderHeader}
          renderItem={({ item }) => (
            <View style={styles.feedCardWrap}>
              <PostCard
                post={mapPostToCard(item, likedIds, savedIds)}
                onPress={() => (router as any).push(`/post/${item._id}`)}
                onToggleLike={() => handleToggleLike(item._id)}
                onToggleSave={() => handleToggleSave(item._id)}
              />
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              title={`No places yet in ${country.name}. Be the first to share one`}
              message="Share a hidden gem or travel spot to inspire fellow explorers."
              actionLabel="Create Post"
              onAction={() => (router as any).push("/create")}
            />
          }
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <Skeleton height={160} borderRadius={BorderRadius.card} />
              </View>
            ) : undefined
          }
          contentContainerStyle={styles.feedContent}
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
        />
      )}

      <CountryPickerSheet
        visible={countrySheetVisible}
        countries={countries}
        selectedCode={country.code}
        onClose={() => setCountrySheetVisible(false)}
        onSelect={(selected) => setCountry(selected)}
      />

      <Toast
        visible={toast.visible}
        message={toast.message}
        variant={toast.type}
        onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))}
      />

      <TouristBottomNav activeTab="home" />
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
    width: 36,
    height: 36,
  },
  countryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.two,
    minHeight: 44,
    maxWidth: 200,
  },
  countryFlag: {
    width: 20,
    height: 20,
    borderRadius: BorderRadius.round,
  },
  countryText: {
    ...Typography.label,
    color: Colors.textPrimary,
    flexShrink: 1,
  },
  skeletonContainer: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  centerState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  feedContent: {
    paddingBottom: Spacing.six,
  },
  listHeader: {
    gap: Spacing.four,
    paddingTop: Spacing.three,
  },
  carouselWrapper: {
    marginHorizontal: Spacing.three,
    height: BANNER_HEIGHT,
    borderRadius: BorderRadius.card,
    overflow: "hidden",
    backgroundColor: Colors.deepForest,
    ...Shadow.medium,
  },
  carouselList: {
    height: BANNER_HEIGHT,
  },
  bannerCard: {
    height: BANNER_HEIGHT,
    width: "100%",
    position: "relative",
  },
  bannerImage: {
    width: "100%",
    height: "100%",
  },
  bannerOverlay: {
    position: "absolute",
    inset: 0,
    justifyContent: "flex-end",
    padding: Spacing.three,
    backgroundColor: "rgba(18, 53, 36, 0.52)",
  },
  bannerTopRow: {
    position: "absolute",
    top: Spacing.two,
    left: Spacing.three,
  },
  sponsoredBadge: {
    backgroundColor: Colors.warmCream,
    paddingHorizontal: Spacing.one,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
  },
  sponsoredText: {
    ...Typography.caption,
    color: Colors.deepForest,
    fontWeight: "700",
    fontSize: 11,
  },
  bannerTitle: {
    ...Typography.h2,
    color: Colors.textOnDark,
  },
  bannerSubtitle: {
    ...Typography.caption,
    color: Colors.warmCream,
    marginTop: 2,
  },
  dotsColumn: {
    position: "absolute",
    right: Spacing.two,
    top: "40%",
    gap: 6,
    alignItems: "center",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.warmCream,
    opacity: 0.45,
  },
  dotActive: {
    height: 14,
    opacity: 1,
    backgroundColor: Colors.sageGreen,
  },
  sectionBlock: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  horizontalList: {
    gap: Spacing.two,
    paddingRight: Spacing.two,
  },
  horizontalCardWrap: {
    width: 280,
  },
  destCard: {
    width: 220,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    ...Shadow.light,
  },
  destImage: {
    width: "100%",
    height: 120,
    backgroundColor: Colors.surfaceMuted,
  },
  destBody: {
    padding: Spacing.two,
    gap: 4,
  },
  destRankRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
  },
  destRankLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    flex: 1,
  },
  destTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  destDesc: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  feedHeadingWrap: {
    paddingHorizontal: Spacing.three,
  },
  feedCardWrap: {
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.two,
  },
  footerLoader: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
