import Feather from "@expo/vector-icons/Feather";
import * as Clipboard from "expo-clipboard";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import MapView, { Circle, Marker } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

import { GuidebookSection } from "@/components/GuidebookSection";
import {
  AppButton,
  AppChip,
  AppInput,
  Avatar,
  BottomSheet,
  EmptyState,
  ErrorState,
  FollowButton,
  SectionHeader,
  Skeleton,
  Toast,
} from "@/components/ui";
import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { collectionService, type Collection } from "@/services/collectionService";
import { followService } from "@/services/followService";
import { postService, type Post } from "@/services/postService";
import { reviewService, type PostReview } from "@/services/reviewService";

const SCREEN_WIDTH = Dimensions.get("window").width;
const GALLERY_HEIGHT = 300;

function formatRelativeTime(isoDate?: string): string {
  if (!isoDate) return "recently";
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export default function PostDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const postId = (params.id as string) || "";
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [galleryIndex, setGalleryIndex] = useState(0);

  const [isFollowing, setIsFollowing] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  const [nearbyPlaces, setNearbyPlaces] = useState<Post[]>([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);

  const [reviews, setReviews] = useState<PostReview[]>([]);
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewTotalPages, setReviewTotalPages] = useState(1);
  const [ratingAverage, setRatingAverage] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [ratingBreakdown, setRatingBreakdown] = useState<Record<string, number>>({});
  const [loadingMoreReviews, setLoadingMoreReviews] = useState(false);

  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [myRating, setMyRating] = useState(5);
  const [myReviewText, setMyReviewText] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const [saveSheetVisible, setSaveSheetVisible] = useState(false);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loadingCollections, setLoadingCollections] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [creatingCollection, setCreatingCollection] = useState(false);

  const [toast, setToast] = useState<{ visible: boolean; message: string; type: "success" | "error" | "info" }>({
    visible: false,
    message: "",
    type: "info",
  });

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ visible: true, message, type });
  }, []);

  const authorObj = useMemo(() => {
    if (!post) return null;
    if (typeof post.authorId === "object" && post.authorId !== null) return post.authorId;
    return post.author || null;
  }, [post]);

  const authorIdStr = authorObj?._id || (typeof post?.authorId === "string" ? post.authorId : "");
  const isOwnPost = Boolean(user && authorIdStr && user.userId === authorIdStr);

  const loadPostData = useCallback(async () => {
    if (!postId) return;
    try {
      setLoading(true);
      setError("");
      const res = await postService.getPostById(postId);
      const loadedPost = res.post;
      setPost(loadedPost);
      setLikeCount(loadedPost.likeCount || 0);

      const resolvedAuthorId =
        typeof loadedPost.authorId === "object" && loadedPost.authorId !== null
          ? loadedPost.authorId._id
          : loadedPost.authorId;

      if (resolvedAuthorId && user && resolvedAuthorId !== user.userId) {
        followService
          .isFollowing(resolvedAuthorId)
          .then((fRes) => setIsFollowing(Boolean(fRes.isFollowing)))
          .catch(() => {});
      }

      if (
        loadedPost.coordinates?.coordinates &&
        loadedPost.coordinates.coordinates.length === 2 &&
        loadedPost.locationPrivacy !== "private" &&
        loadedPost.locationPrivacy !== "restricted"
      ) {
        const [lon, lat] = loadedPost.coordinates.coordinates;
        setNearbyLoading(true);
        postService
          .getNearbyPosts({ latitude: lat, longitude: lon, maxDistance: 25000, page: 1, limit: 8 })
          .then((nRes) => {
            setNearbyPlaces((nRes.posts || []).filter((p) => p._id !== loadedPost._id));
          })
          .catch(() => setNearbyPlaces([]))
          .finally(() => setNearbyLoading(false));
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load this location.");
    } finally {
      setLoading(false);
    }
  }, [postId, user]);

  const loadReviews = useCallback(
    async (pageNum = 1, append = false) => {
      if (!postId) return;
      try {
        if (append) setLoadingMoreReviews(true);
        const res = await reviewService.getPostReviews(postId, { page: pageNum, limit: 8 });
        setReviews((prev) => (append ? [...prev, ...(res.reviews || [])] : res.reviews || []));
        setReviewPage(pageNum);
        setReviewTotalPages(res.totalPages || 1);
        setRatingAverage(res.ratingAverage || 0);
        setReviewCount(res.reviewCount || 0);
        setRatingBreakdown(res.ratingBreakdown || {});
      } catch {
        // Non-fatal if no reviews yet
      } finally {
        setLoadingMoreReviews(false);
      }
    },
    [postId]
  );

  useEffect(() => {
    loadPostData();
    loadReviews(1, false);
  }, [loadPostData, loadReviews]);

  const handleFollowToggle = async (nextValue: boolean) => {
    if (!authorIdStr) return false;
    if (nextValue) {
      const res = await followService.followUser(authorIdStr);
      setIsFollowing(res.followed);
      return res.followed;
    }
    const res = await followService.unfollowUser(authorIdStr);
    setIsFollowing(!res.unfollowed);
    return !res.unfollowed;
  };

  const handleLikeToggle = async () => {
    if (!post) return;
    const prevLiked = liked;
    const prevCount = likeCount;
    setLiked(!prevLiked);
    setLikeCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);
    try {
      const res = await postService.toggleLike(post._id);
      setLiked(res.liked);
      setLikeCount(res.likeCount);
    } catch {
      setLiked(prevLiked);
      setLikeCount(prevCount);
      showToast("Failed to update like.", "error");
    }
  };

  const openSaveSheet = async () => {
    setSaveSheetVisible(true);
    setLoadingCollections(true);
    try {
      const res = await collectionService.getCollections();
      setCollections(res.collections || []);
    } catch {
      showToast("Could not load collections.", "error");
    } finally {
      setLoadingCollections(false);
    }
  };

  const handleSaveToCollection = async (collectionId: string) => {
    if (!post) return;
    try {
      const res = await collectionService.toggleBookmark({
        collectionId,
        targetType: "post",
        targetId: post._id,
      });
      setSaveSheetVisible(false);
      showToast(res.bookmarked ? "Saved to collection" : "Removed from collection", "success");
    } catch {
      showToast("Failed to save to collection.", "error");
    }
  };

  const handleCreateAndSave = async () => {
    const trimmed = newCollectionName.trim();
    if (!trimmed || !post) return;
    setCreatingCollection(true);
    try {
      const created = await collectionService.createCollection({ name: trimmed, isPublic: false });
      await collectionService.toggleBookmark({
        collectionId: created.collection._id,
        targetType: "post",
        targetId: post._id,
      });
      setNewCollectionName("");
      setSaveSheetVisible(false);
      showToast(`Saved to "${trimmed}"`, "success");
    } catch {
      showToast("Failed to create collection.", "error");
    } finally {
      setCreatingCollection(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!post) return;
    if (!myReviewText.trim()) {
      showToast("Please write a short review.", "error");
      return;
    }
    setSubmittingReview(true);
    try {
      await reviewService.addPostReview(post._id, {
        rating: myRating,
        reviewText: myReviewText.trim(),
      });
      setMyReviewText("");
      setReviewModalVisible(false);
      showToast("Review published", "success");
      await loadReviews(1, false);
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not submit review.", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  const onGalleryScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setGalleryIndex(idx);
  };

  const handleCopyPostInfo = async () => {
    if (!post) return;
    const place = [post.locationName, post.destinationName].filter(Boolean).join(", ");
    const coords = hasCoords ? ` (${lat.toFixed(4)}, ${lon.toFixed(4)})` : "";
    await Clipboard.setStringAsync(`${post.title}${place ? ` — ${place}` : ""}${coords}`);
    showToast("Place info copied to clipboard", "success");
  };

  const handleExportOfflineNote = async () => {
    if (!post) return;
    try {
      const content = [
        `AVERRA Travel Note`,
        `Title: ${post.title}`,
        `Location: ${post.locationName || post.destinationName || "N/A"}`,
        hasCoords ? `Coordinates: ${lat}, ${lon}` : "",
        "",
        post.caption || "",
      ]
        .filter(Boolean)
        .join("\n");
      const file = new File(Paths.document, `averra-${post._id}.txt`);
      file.write(content);
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri);
      } else {
        showToast("Saved offline note to device", "success");
      }
    } catch {
      showToast("Could not export travel note", "error");
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <Skeleton height={GALLERY_HEIGHT} />
        <View style={styles.skeletonBody}>
          <Skeleton height={44} />
          <Skeleton height={28} width="75%" />
          <Skeleton height={90} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !post) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <View style={styles.topFallbackBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={styles.iconCircleBtn}
          >
            <Feather name="arrow-left" size={20} color={Colors.textPrimary} />
          </Pressable>
        </View>
        <View style={styles.centerState}>
          <ErrorState
            title="Could not load place"
            message={error || "This post is unavailable."}
            onAction={loadPostData}
          />
        </View>
      </SafeAreaView>
    );
  }

  const images = post.images?.length ? post.images : [];
  const hasCoords =
    post.coordinates?.coordinates &&
    post.coordinates.coordinates.length === 2 &&
    post.locationPrivacy !== "private" &&
    post.locationPrivacy !== "restricted";
  const isApproximate = post.locationPrivacy === "public_approximate" || post.locationPrivacy === "approximate";
  const lat = hasCoords ? post.coordinates!.coordinates[1] : 0;
  const lon = hasCoords ? post.coordinates!.coordinates[0] : 0;

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Photo Gallery */}
        <View style={styles.galleryWrap}>
          {images.length > 0 ? (
            <FlatList
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              data={images}
              keyExtractor={(item, idx) => item.publicId || `${idx}`}
              onMomentumScrollEnd={onGalleryScroll}
              renderItem={({ item }) => (
                <Image
                  source={item.url}
                  style={styles.galleryImage}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  transition={150}
                />
              )}
            />
          ) : (
            <View style={[styles.galleryImage, styles.galleryFallback]}>
              <Feather name="image" size={40} color={Colors.icon} />
            </View>
          )}

          {/* Overlay Back & Save buttons */}
          <View style={styles.galleryOverlayTop}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => router.back()}
              style={({ pressed }) => [styles.overlayBtn, pressed && styles.pressed]}
            >
              <Feather name="arrow-left" size={20} color={Colors.textOnDark} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save to collection"
              onPress={openSaveSheet}
              style={({ pressed }) => [styles.overlayBtn, pressed && styles.pressed]}
            >
              <Feather name="bookmark" size={20} color={Colors.textOnDark} />
            </Pressable>
          </View>

          {images.length > 1 ? (
            <View style={styles.paginationDots}>
              {images.map((_, idx) => (
                <View key={idx} style={[styles.dot, idx === galleryIndex && styles.dotActive]} />
              ))}
            </View>
          ) : null}
        </View>

        {/* Provider Row */}
        <View style={styles.content}>
          <View style={styles.providerRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open profile of ${authorObj?.name || "Explorer"}`}
              onPress={() => {
                if (authorIdStr) (router as any).push(`/provider/${authorIdStr}`);
              }}
              style={styles.providerIdentity}
            >
              <Avatar imageUrl={authorObj?.avatarUrl} name={authorObj?.name || "Explorer"} size={42} />
              <View style={styles.providerMeta}>
                <Text numberOfLines={1} style={styles.providerName}>
                  {authorObj?.name || "AVERRA Explorer"}
                </Text>
                {authorObj?.username ? (
                  <Text numberOfLines={1} style={styles.providerUsername}>
                    @{authorObj.username}
                  </Text>
                ) : null}
              </View>
            </Pressable>
            {!isOwnPost && authorIdStr ? (
              <FollowButton isFollowing={isFollowing} onChange={handleFollowToggle} />
            ) : null}
          </View>

          {/* Title, Location, Time, Rating */}
          <View style={styles.titleBlock}>
            <View style={styles.titleBadgeRow}>
              {post.isHiddenGem ? <AppChip label="Hidden Gem" /> : null}
              {post.category ? <AppChip label={post.category} /> : null}
            </View>
            <Text style={styles.title}>{post.title}</Text>
            <View style={styles.metaRow}>
              <Feather name="map-pin" size={14} color={Colors.forestGreen} />
              <Text style={styles.metaText}>
                {post.locationName || post.destinationName || post.countryName || "Undisclosed location"}
              </Text>
            </View>
            <View style={styles.statsBar}>
              <View style={styles.ratingSummary}>
                <Feather name="star" size={15} color={Colors.warning} />
                <Text style={styles.ratingVal}>
                  {ratingAverage > 0 ? ratingAverage.toFixed(1) : "New"}
                </Text>
                <Text style={styles.ratingCountText}>
                  ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                </Text>
              </View>
              <Text style={styles.timeAgo}>Posted {formatRelativeTime(post.createdAt)}</Text>
            </View>
          </View>

          {/* Like + Quick Actions */}
          <View style={styles.actionStrip}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={liked ? "Unlike post" : "Like post"}
              onPress={handleLikeToggle}
              style={styles.stripAction}
            >
              <Feather name="heart" size={18} color={liked ? Colors.error : Colors.icon} />
              <Text style={styles.stripActionText}>{likeCount} Likes</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save to collection"
              onPress={openSaveSheet}
              style={styles.stripAction}
            >
              <Feather name="bookmark" size={18} color={Colors.forestGreen} />
              <Text style={styles.stripActionText}>Save</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Copy place info"
              onPress={handleCopyPostInfo}
              style={styles.stripAction}
            >
              <Feather name="copy" size={18} color={Colors.forestGreen} />
              <Text style={styles.stripActionText}>Copy</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Export offline note"
              onPress={handleExportOfflineNote}
              style={styles.stripAction}
            >
              <Feather name="download" size={18} color={Colors.forestGreen} />
              <Text style={styles.stripActionText}>Export</Text>
            </Pressable>
          </View>

          {/* Description */}
          <Text style={styles.description}>{post.caption}</Text>

          {/* Tags */}
          {post.hashtags && post.hashtags.length > 0 ? (
            <View style={styles.tagsWrap}>
              {post.hashtags.map((tag, idx) => (
                <AppChip key={`${tag}-${idx}`} label={`#${tag.replace(/^#/, "")}`} />
              ))}
            </View>
          ) : null}

          {/* Included / Not Included / Safety */}
          {post.included && post.included.length > 0 ? (
            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>What&apos;s included</Text>
              {post.included.map((item, idx) => (
                <View key={idx} style={styles.infoListItem}>
                  <Feather name="check-circle" size={16} color={Colors.forestGreen} />
                  <Text style={styles.infoListText}>{item}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {post.notIncluded && post.notIncluded.length > 0 ? (
            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>What&apos;s not included</Text>
              {post.notIncluded.map((item, idx) => (
                <View key={idx} style={styles.infoListItem}>
                  <Feather name="x-circle" size={16} color={Colors.error} />
                  <Text style={styles.infoListText}>{item}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {(post.safetyDetails && post.safetyDetails.length > 0) || post.travelInfo?.safetyInformation ? (
            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>Safety details</Text>
              {post.travelInfo?.safetyInformation ? (
                <View style={styles.infoListItem}>
                  <Feather name="shield" size={16} color={Colors.warning} />
                  <Text style={styles.infoListText}>{post.travelInfo.safetyInformation}</Text>
                </View>
              ) : null}
              {(post.safetyDetails || []).map((item, idx) => (
                <View key={idx} style={styles.infoListItem}>
                  <Feather name="shield" size={16} color={Colors.warning} />
                  <Text style={styles.infoListText}>{item}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {/* Pocket Traveler Guidebook */}
          <GuidebookSection
            destinationId={
              typeof post.destinationId === "object"
                ? (post.destinationId as any)?.id || (post.destinationId as any)?.name?.toLowerCase()
                : post.destinationName?.toLowerCase()
            }
            placeName={post.destinationName || post.locationName}
          />

          {/* Map Preview */}
          <View style={styles.sectionBlock}>
            <SectionHeader title="Location Preview" />
            {hasCoords ? (
              <View style={styles.mapContainer}>
                <MapView
                  style={styles.map}
                  initialRegion={{
                    latitude: lat,
                    longitude: lon,
                    latitudeDelta: isApproximate ? 0.08 : 0.02,
                    longitudeDelta: isApproximate ? 0.08 : 0.02,
                  }}
                  scrollEnabled={false}
                  zoomEnabled={false}
                >
                  {isApproximate ? (
                    <Circle
                      center={{ latitude: lat, longitude: lon }}
                      radius={1500}
                      fillColor="rgba(62, 123, 39, 0.22)"
                      strokeColor={Colors.forestGreen}
                      strokeWidth={2}
                    />
                  ) : (
                    <Marker coordinate={{ latitude: lat, longitude: lon }} title={post.title} />
                  )}
                </MapView>
                {isApproximate ? (
                  <Text style={styles.privacyNote}>Approximate area shown for location privacy</Text>
                ) : null}
              </View>
            ) : (
              <View style={styles.privateMapPlaceholder}>
                <Feather name="lock" size={20} color={Colors.icon} />
                <Text style={styles.privateMapText}>
                  Exact coordinates are kept private by the author.
                </Text>
              </View>
            )}
          </View>

          {/* Nearby Hotels & Resorts / Places */}
          <View style={styles.sectionBlock}>
            <SectionHeader title="Nearby Hotels & Resorts" />
            {nearbyLoading ? (
              <Skeleton height={140} borderRadius={BorderRadius.card} />
            ) : nearbyPlaces.length === 0 ? (
              <EmptyState
                title="No nearby stays listed yet"
                message="Nearby hotels, stays, and local spots around these coordinates will appear here."
              />
            ) : (
              <FlatList
                horizontal
                data={nearbyPlaces}
                keyExtractor={(item) => item._id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.nearbyList}
                renderItem={({ item }) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={item.title}
                    onPress={() => (router as any).push(`/post/${item._id}`)}
                    style={({ pressed }) => [styles.nearbyCard, pressed && styles.pressed]}
                  >
                    <Image
                      source={item.images?.[0]?.url || item.images?.[0]?.thumbnailUrl}
                      style={styles.nearbyImg}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                    />
                    <View style={styles.nearbyBody}>
                      <Text numberOfLines={1} style={styles.nearbyTitle}>
                        {item.title}
                      </Text>
                      {typeof item.distanceKm === "number" ? (
                        <Text style={styles.nearbyDist}>{item.distanceKm.toFixed(1)} km away</Text>
                      ) : null}
                    </View>
                  </Pressable>
                )}
              />
            )}
          </View>

          {/* Reviews Section */}
          <View style={styles.sectionBlock}>
            <View style={styles.reviewsHeader}>
              <SectionHeader title="Reviews" />
              {!isOwnPost ? (
                <AppButton
                  fullWidth={false}
                  size="small"
                  label="Write a review"
                  onPress={() => setReviewModalVisible(true)}
                />
              ) : null}
            </View>

            {/* Rating Breakdown */}
            <View style={styles.breakdownCard}>
              <View style={styles.breakdownScoreCol}>
                <Text style={styles.bigRating}>
                  {ratingAverage > 0 ? ratingAverage.toFixed(1) : "0.0"}
                </Text>
                <Text style={styles.reviewSubCount}>
                  {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
                </Text>
              </View>
              <View style={styles.breakdownBarsCol}>
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = ratingBreakdown[String(star)] || 0;
                  const pct = reviewCount > 0 ? (count / reviewCount) * 100 : 0;
                  return (
                    <View key={star} style={styles.barRow}>
                      <Text style={styles.barStar}>{star}</Text>
                      <Feather name="star" size={11} color={Colors.warning} />
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { width: `${pct}%` }]} />
                      </View>
                      <Text style={styles.barCount}>{count}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Written Reviews */}
            {reviews.length === 0 ? (
              <EmptyState
                title="No reviews yet"
                message="Be the first traveller to share a review for this place."
              />
            ) : (
              <View style={styles.reviewsList}>
                {reviews.map((rev) => (
                  <View key={rev._id} style={styles.reviewCard}>
                    <View style={styles.reviewAuthorRow}>
                      <Avatar
                        imageUrl={rev.reviewerId?.avatarUrl}
                        name={rev.reviewerId?.name || "Traveller"}
                        size={32}
                      />
                      <View style={styles.reviewAuthorMeta}>
                        <Text style={styles.reviewAuthorName}>
                          {rev.reviewerId?.name || "Traveller"}
                        </Text>
                        <Text style={styles.reviewDate}>
                          {formatRelativeTime(rev.createdAt)}
                        </Text>
                      </View>
                      <View style={styles.reviewStarPill}>
                        <Feather name="star" size={12} color={Colors.warning} />
                        <Text style={styles.reviewStarText}>{rev.rating}</Text>
                      </View>
                    </View>
                    <Text style={styles.reviewText}>{rev.reviewText}</Text>
                  </View>
                ))}
                {reviewPage < reviewTotalPages ? (
                  <AppButton
                    label="Load more reviews"
                    variant="secondary"
                    loading={loadingMoreReviews}
                    onPress={() => loadReviews(reviewPage + 1, true)}
                  />
                ) : null}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Save to Collection Sheet */}
      <BottomSheet
        visible={saveSheetVisible}
        onClose={() => setSaveSheetVisible(false)}
        title="Save to collection"
      >
        <View style={styles.sheetBody}>
          {loadingCollections ? (
            <Skeleton height={80} />
          ) : collections.length === 0 ? (
            <Text style={styles.sheetEmpty}>No collections yet. Create one below.</Text>
          ) : (
            <ScrollView
              style={styles.collectionSheetList}
              bounces={false}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {collections.map((item) => (
                <Pressable
                  key={item._id}
                  accessibilityRole="button"
                  accessibilityLabel={`Save to ${item.name}`}
                  onPress={() => handleSaveToCollection(item._id)}
                  style={({ pressed }) => [styles.collectionOption, pressed && styles.pressed]}
                >
                  <Feather name="folder" size={18} color={Colors.forestGreen} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.collectionOptionName}>{item.name}</Text>
                    <Text style={styles.collectionOptionCount}>{item.itemCount} items</Text>
                  </View>
                  <Feather name="plus-circle" size={18} color={Colors.forestGreen} />
                </Pressable>
              ))}
            </ScrollView>
          )}
          <View style={styles.createColRow}>
            <View style={{ flex: 1 }}>
              <AppInput
                label="New collection"
                placeholder="Collection name"
                value={newCollectionName}
                onChangeText={setNewCollectionName}
              />
            </View>
            <AppButton
              fullWidth={false}
              size="medium"
              label="Create"
              loading={creatingCollection}
              disabled={!newCollectionName.trim()}
              onPress={handleCreateAndSave}
            />
          </View>
        </View>
      </BottomSheet>

      {/* Write Review Sheet */}
      <BottomSheet
        visible={reviewModalVisible}
        onClose={() => setReviewModalVisible(false)}
        title="Write a review"
      >
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={styles.sheetBody}>
            <Text style={styles.starPickerLabel}>Your rating</Text>
            <View style={styles.starPickerRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  accessibilityRole="button"
                  accessibilityLabel={`Rate ${star} stars`}
                  onPress={() => setMyRating(star)}
                  style={styles.starTap}
                >
                  <Feather
                    name="star"
                    size={28}
                    color={star <= myRating ? Colors.warning : Colors.border}
                  />
                </Pressable>
              ))}
            </View>
            <TextInput
              style={styles.reviewInput}
              placeholder="Share what made this place memorable..."
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={4}
              value={myReviewText}
              onChangeText={setMyReviewText}
            />
            <AppButton
              label="Submit Review"
              loading={submittingReview}
              onPress={handleSubmitReview}
            />
          </View>
        </KeyboardAvoidingView>
      </BottomSheet>

      <Toast
        visible={toast.visible}
        message={toast.message}
        variant={toast.type}
        onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  skeletonBody: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  topFallbackBar: {
    padding: Spacing.three,
  },
  iconCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  centerState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingBottom: Spacing.six,
  },
  galleryWrap: {
    height: GALLERY_HEIGHT,
    position: "relative",
    backgroundColor: Colors.surfaceMuted,
  },
  galleryImage: {
    width: SCREEN_WIDTH,
    height: GALLERY_HEIGHT,
  },
  galleryFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  galleryOverlayTop: {
    position: "absolute",
    top: Spacing.two,
    left: Spacing.three,
    right: Spacing.three,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  overlayBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.round,
    backgroundColor: "rgba(18, 53, 36, 0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
  paginationDots: {
    position: "absolute",
    bottom: Spacing.two,
    alignSelf: "center",
    flexDirection: "row",
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.warmCream,
    opacity: 0.5,
  },
  dotActive: {
    width: 18,
    opacity: 1,
    backgroundColor: Colors.sageGreen,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  providerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
    backgroundColor: Colors.surface,
    padding: Spacing.two,
    borderRadius: BorderRadius.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  providerIdentity: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    flex: 1,
    minHeight: 44,
  },
  providerMeta: {
    flex: 1,
  },
  providerName: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  providerUsername: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  titleBlock: {
    gap: Spacing.one,
  },
  titleBadgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.one,
  },
  title: {
    ...Typography.h1,
    color: Colors.textPrimary,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    ...Typography.body,
    color: Colors.textSecondary,
    flex: 1,
  },
  statsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ratingSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingVal: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  ratingCountText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  timeAgo: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  actionStrip: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  stripAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.three,
    minHeight: 44,
  },
  stripActionText: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  description: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.one,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    padding: Spacing.three,
    gap: Spacing.one,
    ...Shadow.light,
  },
  infoCardTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  infoListItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.one,
  },
  infoListText: {
    ...Typography.body,
    color: Colors.textSecondary,
    flex: 1,
  },
  sectionBlock: {
    gap: Spacing.two,
  },
  mapContainer: {
    borderRadius: BorderRadius.card,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  map: {
    width: "100%",
    height: 180,
  },
  privacyNote: {
    ...Typography.caption,
    color: Colors.textSecondary,
    padding: Spacing.two,
  },
  privateMapPlaceholder: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    padding: Spacing.three,
  },
  privateMapText: {
    ...Typography.body,
    color: Colors.textSecondary,
    flex: 1,
  },
  nearbyList: {
    gap: Spacing.two,
  },
  nearbyCard: {
    width: 170,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    ...Shadow.light,
  },
  nearbyImg: {
    width: "100%",
    height: 100,
    backgroundColor: Colors.surfaceMuted,
  },
  nearbyBody: {
    padding: Spacing.two,
    gap: 2,
  },
  nearbyTitle: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  nearbyDist: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  reviewsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  breakdownCard: {
    flexDirection: "row",
    gap: Spacing.three,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    padding: Spacing.three,
  },
  breakdownScoreCol: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 72,
  },
  bigRating: {
    ...Typography.display,
    color: Colors.textPrimary,
  },
  reviewSubCount: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  breakdownBarsCol: {
    flex: 1,
    gap: 4,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  barStar: {
    ...Typography.caption,
    color: Colors.textPrimary,
    width: 10,
  },
  barTrack: {
    flex: 1,
    height: 6,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.surfaceMuted,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    backgroundColor: Colors.forestGreen,
  },
  barCount: {
    ...Typography.caption,
    color: Colors.textSecondary,
    width: 18,
    textAlign: "right",
  },
  reviewsList: {
    gap: Spacing.two,
  },
  reviewCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  reviewAuthorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  reviewAuthorMeta: {
    flex: 1,
  },
  reviewAuthorName: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  reviewDate: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  reviewStarPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: Spacing.one,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
  },
  reviewStarText: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: "700",
  },
  reviewText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  sheetBody: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  collectionSheetList: {
    maxHeight: 220,
  },
  sheetEmpty: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingVertical: Spacing.three,
  },
  collectionOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    minHeight: 48,
  },
  collectionOptionName: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  collectionOptionCount: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  createColRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: Spacing.two,
  },
  starPickerLabel: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  starPickerRow: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  starTap: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewInput: {
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    padding: Spacing.two,
    minHeight: 100,
    textAlignVertical: "top",
    ...Typography.body,
    color: Colors.textPrimary,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
