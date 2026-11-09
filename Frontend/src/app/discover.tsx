import React, { useState, useEffect, useCallback } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { ExperienceCard } from "@/components/ExperienceCard";
import { Loading } from "@/components/Loading";
import { TouristBottomNav } from "@/components/TouristBottomNav";
import { LocationSelectorModal } from "@/components/LocationSelectorModal";
import { DemoBanner } from "@/components/DemoBadge";
import { experienceService, type Experience } from "@/services/experienceService";
import { destinationService, type Destination } from "@/services/destinationService";
import { Colors, Spacing, BorderRadius, Shadow } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "culture-heritage", label: "Culture & Heritage" },
  { id: "food-drink", label: "Food & Drink" },
  { id: "arts-crafts", label: "Arts & Crafts" },
  { id: "local-tours", label: "Local Tours" },
  { id: "nature-outdoors", label: "Nature" },
  { id: "markets-shopping", label: "Markets" },
];

export default function DiscoverScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [selectedLocation, setSelectedLocation] = useState<string>("Ahmedabad");
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [currentDestination, setCurrentDestination] = useState<Destination | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [expResponse, dests] = await Promise.all([
        experienceService.list({
          city: selectedLocation,
          category: selectedCategory !== "all" ? selectedCategory : undefined,
        }),
        destinationService.list(),
      ]);

      setExperiences(expResponse.experiences);
      setDestinations(dests);

      const matchedDest = dests.find(
        (d) =>
          d.name.toLowerCase() === selectedLocation.toLowerCase() ||
          d.id.toLowerCase() === selectedLocation.toLowerCase()
      );
      setCurrentDestination(matchedDest || null);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load experiences");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedLocation, selectedCategory]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleCardPress = (id: string) => {
    (router as any).push(`/experience/${id}`);
  };

  const hasDemo = experiences.some((e) => e.isDemo);

  return (
    <View style={styles.screen}>
      {hasDemo && <DemoBanner />}

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
      >
        {/* Brand & Location Bar */}
        <View style={styles.header}>
          <View style={styles.topBar}>
            <View style={styles.brandRow}>
              <Image
                source={require("../../assets/images/averra-mascot.png")}
                style={styles.headerMascot}
                resizeMode="contain"
                accessibilityLabel="AVERRA"
              />
              <View>
                <Text style={styles.brandTitle}>AVERRA</Text>
                <Text style={styles.tagline}>Discover Beyond the Ordinary.</Text>
              </View>
            </View>

            {user?.role === "admin" && (
              <TouchableOpacity
                style={styles.adminSwitchBtn}
                onPress={() => (router as any).replace("/admin/dashboard")}
              >
                <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
                <Text style={styles.adminSwitchText}>Admin Portal</Text>
              </TouchableOpacity>
            )}

            {user?.role === "insider" && (
              <TouchableOpacity
                style={styles.hostSwitchBtn}
                onPress={() => (router as any).replace("/host/dashboard")}
              >
                <Ionicons name="grid" size={14} color="#FFFFFF" />
                <Text style={styles.adminSwitchText}>Insider Hub</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Location Selector Pill */}
          <TouchableOpacity
            style={styles.locationPill}
            activeOpacity={0.8}
            onPress={() => setLocationModalVisible(true)}
          >
            <View style={styles.locationIconWrap}>
              <Ionicons name="location-sharp" size={18} color={Colors.primary} />
            </View>
            <View style={{ flex: 1, marginHorizontal: 8 }}>
              <Text style={styles.locationSub}>CURRENT DESTINATION</Text>
              <Text style={styles.locationName}>{selectedLocation}</Text>
            </View>
            <View style={styles.changeBtn}>
              <Text style={styles.changeBtnText}>Change</Text>
              <Ionicons name="chevron-forward" size={14} color={Colors.primary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Destination Editorial Spotlight */}
        {currentDestination && (
          <View style={styles.destBanner}>
            <Image
              source={{ uri: currentDestination.heroImage }}
              style={styles.destHeroImage}
              resizeMode="cover"
            />
            <View style={styles.destOverlay}>
              <View style={styles.destBadgeRow}>
                <Text style={styles.destCountry}>{currentDestination.countryName}</Text>
                {currentDestination.bestTimeToVisit && (
                  <Text style={styles.destSeason}>
                    Season: {currentDestination.bestTimeToVisit}
                  </Text>
                )}
              </View>
              <Text style={styles.destTitle}>{currentDestination.name}</Text>
              <Text style={styles.destDesc} numberOfLines={2}>
                {currentDestination.shortDescription}
              </Text>
            </View>
          </View>
        )}

        {/* Categories Bar */}
        <View style={styles.categoriesSection}>
          <Text style={styles.sectionTitle}>BROWSE BY INTEREST</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {CATEGORIES.map((cat) => (
              <Chip
                key={cat.id}
                label={cat.label}
                selected={selectedCategory === cat.id}
                onPress={() => setSelectedCategory(cat.id)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Experiences Section */}
        <View style={styles.feedSection}>
          <View style={styles.feedHeader}>
            <View>
              <Text style={styles.sectionTitle}>
                AUTHENTIC EXPERIENCES IN {selectedLocation.toUpperCase()}
              </Text>
              <Text style={styles.resultsCount}>
                {experiences.length} verified {experiences.length === 1 ? "listing" : "listings"} available
              </Text>
            </View>
          </View>

          {loading ? (
            <Loading />
          ) : error ? (
            <ErrorMessage message={error} onRetry={loadData} />
          ) : experiences.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="compass-outline" size={48} color={Colors.textSecondary} style={{ marginBottom: 12 }} />
              <Text style={styles.emptyTitle}>No experiences found in this location.</Text>
              <Text style={styles.emptySub}>
                We only show authentic, verified listings from active local guides.
              </Text>
              <TouchableOpacity
                style={styles.changeLocAction}
                onPress={() => setLocationModalVisible(true)}
              >
                <Text style={styles.changeLocActionText}>Select Another Location</Text>
              </TouchableOpacity>
            </View>
          ) : (
            experiences.map((item) => (
              <ExperienceCard
                key={item._id}
                id={item._id}
                title={item.title}
                category={item.category}
                price={item.price}
                currency={item.currency}
                priceUnit={item.priceUnit}
                durationMinutes={item.durationMinutes}
                neighbourhood={item.neighbourhood}
                city={item.city}
                image={
                  item.images?.[0] ||
                  item.media?.[0]?.imageUrl ||
                  "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800"
                }
                hostName={item.host?.name}
                ratingAverage={item.ratingAverage}
                ratingCount={item.ratingCount}
                isDemo={item.isDemo}
                onPress={handleCardPress}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Location Selection Modal */}
      <LocationSelectorModal
        visible={locationModalVisible}
        onClose={() => setLocationModalVisible(false)}
        selectedLocation={selectedLocation}
        onSelectLocation={(loc) => setSelectedLocation(loc.name)}
      />

      {/* Bottom Navigation */}
      <TouristBottomNav activeTab="home" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: Spacing.six,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.three,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerMascot: {
    width: 38,
    height: 40,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.textPrimary,
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  adminSwitchBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.deepForest,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
    gap: 4,
  },
  hostSwitchBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.forestGreen,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
    gap: 4,
  },
  adminSwitchText: {
    color: Colors.textOnPrimary,
    fontSize: 11,
    fontWeight: "700",
  },
  locationPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    padding: Spacing.two,
  },
  locationIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  locationSub: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textSecondary,
    letterSpacing: 0.8,
  },
  locationName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  changeBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  changeBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.forestGreen,
    marginRight: 2,
  },
  destBanner: {
    marginHorizontal: Spacing.four,
    marginTop: Spacing.four,
    borderRadius: BorderRadius.large,
    overflow: "hidden",
    height: 180,
    position: "relative",
    ...Shadow.medium,
  },
  destHeroImage: {
    width: "100%",
    height: "100%",
  },
  destOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.overlay,
    padding: Spacing.three,
  },
  destBadgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  destCountry: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.accent,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  destSeason: {
    fontSize: 11,
    color: "#FFFFFF",
    opacity: 0.85,
  },
  destTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  destDesc: {
    fontSize: 12,
    color: Colors.warmCream,
    lineHeight: 16,
  },
  categoriesSection: {
    marginTop: Spacing.four,
    paddingHorizontal: Spacing.four,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: Spacing.two,
  },
  categoryScroll: {
    gap: 8,
    paddingBottom: 4,
  },
  feedSection: {
    marginTop: Spacing.four,
    paddingHorizontal: Spacing.four,
  },
  feedHeader: {
    marginBottom: Spacing.three,
  },
  resultsCount: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  emptyContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    padding: Spacing.six,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    marginVertical: Spacing.two,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing.four,
    maxWidth: 280,
  },
  changeLocAction: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.four,
    paddingVertical: 10,
    borderRadius: BorderRadius.medium,
  },
  changeLocActionText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
