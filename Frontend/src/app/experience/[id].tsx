import { useState, useEffect } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { Loading } from "@/components/Loading";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { DemoBadge, DemoBanner } from "@/components/DemoBadge";
import { experienceService, type Experience } from "@/services/experienceService";
import { favouriteService } from "@/services/favouriteService";
import { reviewService, type Review } from "@/services/reviewService";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function ExperienceDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const experienceId = (params.id as string) ?? "";

  const [experience, setExperience] = useState<Experience | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingFav, setSavingFav] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (experienceId) {
      loadExperience();
      checkSavedStatus();
      loadReviews();
    }
  }, [experienceId]);

  const loadExperience = async () => {
    try {
      setLoading(true);
      const exp = await experienceService.getById(experienceId);
      setExperience(exp);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load experience details.");
    } finally {
      setLoading(false);
    }
  };

  const checkSavedStatus = async () => {
    try {
      const favs = await favouriteService.list();
      const match = favs.some((f: any) => {
        const id = f.experienceId?._id || f.experienceId;
        return id === experienceId;
      });
      setIsSaved(match);
    } catch {
      // ignore
    }
  };

  const loadReviews = async () => {
    try {
      const revs = await reviewService.getByExperience(experienceId);
      setReviews(revs);
    } catch {
      // ignore
    }
  };

  const handleToggleSave = async () => {
    if (savingFav) return;
    setSavingFav(true);
    try {
      if (isSaved) {
        await favouriteService.remove(experienceId);
        setIsSaved(false);
      } else {
        await favouriteService.add(experienceId);
        setIsSaved(true);
      }
    } catch {
      // ignore
    } finally {
      setSavingFav(false);
    }
  };

  const handleBook = () => {
    if (!experience) return;
    (router as any).push(`/book/${experience._id}`);
  };

  const handleViewProvider = () => {
    if (!experience?.hostId) return;
    const hostId = typeof experience.hostId === "object" ? experience.hostId._id : experience.hostId;
    if (hostId) {
      (router as any).push(`/provider/${hostId}`);
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  if (!experience) return null;

  const heroImage =
    experience.media?.[0]?.url ||
    experience.images?.[0] ||
    "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80";

  const firstMedia = experience.media?.[0];
  const photographer = firstMedia?.photographer;

  const hostObj: any = typeof experience.hostId === "object" ? experience.hostId : null;
  const hostName = hostObj?.name || (experience as any).host?.name || "Local Heritage Insider";
  const hostBio = hostObj?.bio || (experience as any).host?.bio || "A verified local cultural insider dedicated to preserving authentic Indian heritage.";

  return (
    <View style={styles.screenWrapper}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {experience.isDemo && <DemoBanner />}

        {/* Hero Image Section */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: heroImage }} style={styles.heroImage} resizeMode="cover" />

          {/* Top Actions Floating Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.iconCircle} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={20} color={Colors.primary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconCircle}
              onPress={handleToggleSave}
              disabled={savingFav}
            >
              <Ionicons
                name={isSaved ? "heart" : "heart-outline"}
                size={22}
                color={isSaved ? Colors.error : Colors.primary}
              />
            </TouchableOpacity>
          </View>

          {/* Photographer attribution banner */}
          {photographer ? (
            <View style={styles.photographerPill}>
              <Ionicons name="camera-outline" size={12} color="#FFFFFF" />
              <Text style={styles.photographerText}>
                Photo: {photographer}
                {firstMedia?.license ? ` (${firstMedia.license})` : ""}
              </Text>
            </View>
          ) : null}

          {experience.isDemo && (
            <View style={styles.demoBadgeOverlay}>
              <DemoBadge />
            </View>
          )}
        </View>

        <View style={styles.content}>
          {/* Location & Category Badges */}
          <View style={styles.tagsRow}>
            <View style={styles.locationPill}>
              <Ionicons name="location" size={13} color={Colors.primary} />
              <Text style={styles.locationPillText}>
                {experience.city}
                {experience.neighbourhood ? ` • ${experience.neighbourhood}` : ""}
              </Text>
            </View>
            <Chip label={experience.category.toUpperCase()} />
          </View>

          <Text style={styles.title}>{experience.title}</Text>

          {/* Ratings & Duration Strip */}
          <View style={styles.ratingDurationRow}>
            <View style={styles.metaStat}>
              <Ionicons name="star" size={16} color={Colors.warning} />
              {experience.ratingCount && experience.ratingCount > 0 ? (
                <Text style={styles.ratingText}>
                  {experience.ratingAverage?.toFixed(1) || "5.0"}{" "}
                  <Text style={styles.ratingCount}>({experience.ratingCount} reviews)</Text>
                </Text>
              ) : (
                <Text style={styles.ratingTextMuted}>No reviews yet</Text>
              )}
            </View>

            <View style={styles.metaDivider} />

            <View style={styles.metaStat}>
              <Ionicons name="time-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.statText}>
                {Math.round(experience.durationMinutes / 60)} hrs
              </Text>
            </View>

            <View style={styles.metaDivider} />

            <View style={styles.metaStat}>
              <Ionicons name="people-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.statText}>
                {experience.minGroupSize}–{experience.maxGroupSize} guests
              </Text>
            </View>
          </View>

          {/* Summary / Insider Note */}
          {experience.summary ? (
            <View style={styles.summaryBox}>
              <View style={styles.summaryHeader}>
                <Ionicons name="sparkles" size={15} color={Colors.accent} />
                <Text style={styles.summaryLabel}>The Experience Story</Text>
              </View>
              <Text style={styles.summaryText}>{experience.summary}</Text>
            </View>
          ) : null}

          {/* Full Description */}
          <Text style={styles.sectionHeading}>About this Journey</Text>
          <Text style={styles.descriptionText}>{experience.description}</Text>

          {/* Inclusions */}
          {experience.inclusions && experience.inclusions.length > 0 && (
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>What&apos;s Included</Text>
              {experience.inclusions.map((item, i) => (
                <View key={i} style={styles.checkItem}>
                  <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                  <Text style={styles.checkItemText}>{item}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Exclusions */}
          {experience.exclusions && experience.exclusions.length > 0 && (
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>Not Included</Text>
              {experience.exclusions.map((item, i) => (
                <View key={i} style={styles.checkItem}>
                  <Ionicons name="close-circle-outline" size={18} color={Colors.textSecondary} />
                  <Text style={styles.checkItemTextMuted}>{item}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Meeting Point */}
          {experience.meetingPoint && (
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>Meeting Point</Text>
              <View style={styles.infoCard}>
                <Ionicons name="navigate-circle-outline" size={24} color={Colors.primary} />
                <View style={styles.infoCardContent}>
                  <Text style={styles.infoCardTitle}>Designated Location</Text>
                  <Text style={styles.infoCardDesc}>{experience.meetingPoint}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Safety & Accessibility */}
          {(experience.safetyInformation || experience.accessibility) && (
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>Safety & Accessibility</Text>
              {experience.accessibility ? (
                <View style={styles.accessibilityRow}>
                  <Ionicons name="information-circle-outline" size={18} color={Colors.sageGreen} />
                  <Text style={styles.accessibilityText}>
                    Accessibility: {experience.accessibility}
                  </Text>
                </View>
              ) : null}
              {experience.safetyInformation ? (
                <View style={styles.accessibilityRow}>
                  <Ionicons name="shield-checkmark-outline" size={18} color={Colors.sageGreen} />
                  <Text style={styles.accessibilityText}>
                    Safety: {experience.safetyInformation}
                  </Text>
                </View>
              ) : null}
            </View>
          )}

          {/* Host / Insider Card */}
          <View style={styles.hostCard}>
            <View style={styles.hostHeader}>
              <View style={styles.hostAvatar}>
                <Ionicons name="person" size={24} color={Colors.primary} />
              </View>
              <View style={styles.hostInfo}>
                <Text style={styles.hostRoleLabel}>Hosted by</Text>
                <Text style={styles.hostName}>{hostName}</Text>
                {hostObj?.verificationStatus === "verified" ? (
                  <View style={styles.verifiedRow}>
                    <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
                    <Text style={styles.verifiedText}>Verified AVERRA Insider</Text>
                  </View>
                ) : null}
              </View>
              <TouchableOpacity style={styles.viewProfileBtn} onPress={handleViewProvider}>
                <Text style={styles.viewProfileBtnText}>View</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.hostBio}>{hostBio}</Text>
          </View>

          {/* Reviews Section */}
          <View style={styles.sectionBlock}>
            <View style={styles.reviewsHeaderRow}>
              <Text style={styles.sectionHeading}>Authentic Reviews</Text>
              <Text style={styles.reviewsCountPill}>
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </Text>
            </View>

            {reviews.length === 0 ? (
              <View style={styles.emptyReviewsBox}>
                <Ionicons name="chatbubbles-outline" size={28} color={Colors.textSecondary} />
                <Text style={styles.emptyReviewsTitle}>No reviews yet</Text>
                <Text style={styles.emptyReviewsSubtitle}>
                  Reviews are only written by verified tourists after completing a booking.
                </Text>
              </View>
            ) : (
              reviews.map((rev) => (
                <View key={rev._id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <Text style={styles.reviewerName}>{rev.reviewerDisplayName || "Traveler"}</Text>
                    <View style={styles.starRow}>
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Ionicons key={idx} name="star" size={14} color={Colors.warning} />
                      ))}
                    </View>
                  </View>
                  <Text style={styles.reviewText}>{rev.reviewText}</Text>
                  <Text style={styles.reviewDate}>
                    {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Fixed Bottom Booking Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPriceCol}>
          <Text style={styles.bottomPriceLabel}>Price</Text>
          <Text style={styles.bottomPrice}>
            {experience.currency} {experience.price.toLocaleString("en-IN")}{" "}
            <Text style={styles.bottomPriceUnit}>
              {experience.priceUnit ? `/ ${experience.priceUnit}` : "/ person"}
            </Text>
          </Text>
        </View>

        <TouchableOpacity style={styles.bookButton} onPress={handleBook}>
          <Text style={styles.bookButtonText}>Book Experience</Text>
          <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 320,
    backgroundColor: Colors.deepForest,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  topBar: {
    position: "absolute",
    top: 40,
    left: Spacing.four,
    right: Spacing.four,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    alignItems: "center",
    justifyContent: "center",
    ...Shadow.light,
  },
  photographerPill: {
    position: "absolute",
    bottom: Spacing.three,
    left: Spacing.four,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
  },
  photographerText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "500",
  },
  demoBadgeOverlay: {
    position: "absolute",
    bottom: Spacing.three,
    right: Spacing.four,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
  },
  tagsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },
  locationPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  locationPillText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text,
    lineHeight: 32,
    marginBottom: Spacing.three,
  },
  ratingDurationRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    padding: Spacing.three,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.four,
  },
  metaStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
  },
  ratingCount: {
    fontSize: 12,
    fontWeight: "400",
    color: Colors.textSecondary,
  },
  ratingTextMuted: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  metaDivider: {
    width: 1,
    height: 16,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.two,
  },
  statText: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: "500",
  },
  summaryBox: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: BorderRadius.medium,
    borderLeftWidth: 4,
    borderLeftColor: Colors.accent,
    padding: Spacing.three,
    marginBottom: Spacing.four,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.primary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summaryText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 21,
    fontStyle: "italic",
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.two,
  },
  descriptionText: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 24,
    marginBottom: Spacing.four,
  },
  sectionBlock: {
    marginBottom: Spacing.four,
  },
  checkItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.two,
    marginBottom: Spacing.one,
  },
  checkItemText: {
    fontSize: 14,
    color: Colors.text,
    flex: 1,
    lineHeight: 20,
  },
  checkItemTextMuted: {
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    backgroundColor: Colors.surface,
    padding: Spacing.three,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoCardContent: {
    flex: 1,
  },
  infoCardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
  },
  infoCardDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  accessibilityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginBottom: Spacing.one,
  },
  accessibilityText: {
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
  },
  hostCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.four,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.five,
  },
  hostHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.two,
  },
  hostAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  hostInfo: {
    flex: 1,
    marginLeft: Spacing.two,
  },
  hostRoleLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    textTransform: "uppercase",
  },
  hostName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
  },
  verifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  verifiedText: {
    fontSize: 11,
    color: Colors.success,
    fontWeight: "600",
  },
  viewProfileBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  viewProfileBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary,
  },
  hostBio: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  reviewsHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.two,
  },
  reviewsCountPill: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  emptyReviewsBox: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surface,
    padding: Spacing.four,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyReviewsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    marginTop: Spacing.two,
  },
  emptyReviewsSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 16,
  },
  reviewCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.three,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.two,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  reviewerName: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
  },
  starRow: {
    flexDirection: "row",
    gap: 2,
  },
  reviewText: {
    fontSize: 13,
    color: Colors.text,
    lineHeight: 19,
  },
  reviewDate: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    ...Shadow.medium,
  },
  bottomPriceCol: {
    flex: 1,
  },
  bottomPriceLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    textTransform: "uppercase",
  },
  bottomPrice: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  bottomPriceUnit: {
    fontSize: 12,
    fontWeight: "400",
    color: Colors.textSecondary,
  },
  bookButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    backgroundColor: Colors.forestGreen,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.medium,
  },
  bookButtonText: {
    color: Colors.textOnPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
});
