import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { Colors, Spacing, BorderRadius, Shadow } from "@/constants/theme";
import { ExperienceCard } from "@/components/ExperienceCard";
import { Chip } from "@/components/Chip";
import { ErrorMessage } from "@/components/ErrorMessage";
import { TouristBottomNav } from "@/components/TouristBottomNav";
import { LocationSelectorModal } from "@/components/LocationSelectorModal";
import { DemoBanner } from "@/components/DemoBadge";
import { experienceService, type Experience } from "@/services/experienceService";

const CATEGORIES = [
  { id: "all", label: "All Categories" },
  { id: "culture-heritage", label: "Culture & Heritage" },
  { id: "food-drink", label: "Food & Drink" },
  { id: "arts-crafts", label: "Arts & Crafts" },
  { id: "local-tours", label: "Local Tours" },
  { id: "nature-outdoors", label: "Nature" },
];

const SORT_OPTIONS = [
  { id: "newest", label: "Newest" },
  { id: "price_asc", label: "Price: Low to High" },
  { id: "price_desc", label: "Price: High to Low" },
  { id: "duration_asc", label: "Shortest" },
];

export default function ExploreScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ location?: string; category?: string }>();

  const [selectedLocation, setSelectedLocation] = useState<string>(
    params.location || "Ahmedabad"
  );
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>(
    params.category || "all"
  );
  const [selectedSort, setSelectedSort] = useState<string>("newest");
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchExperiences = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await experienceService.list({
        city: selectedLocation,
        q: searchQuery.trim() || undefined,
        category: selectedCategory !== "all" ? selectedCategory : undefined,
        sort: selectedSort,
      });

      setExperiences(response.experiences);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load experiences");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedLocation, searchQuery, selectedCategory, selectedSort]);

  useEffect(() => {
    fetchExperiences();
  }, [fetchExperiences]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchExperiences();
  };

  const hasDemo = experiences.some((e) => e.isDemo);

  return (
    <View style={styles.screen}>
      {hasDemo && <DemoBanner />}

      {/* Header & Location Selection */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <Text style={styles.screenTitle}>Explore</Text>
          <TouchableOpacity
            style={styles.locationPill}
            onPress={() => setLocationModalVisible(true)}
          >
            <Ionicons name="location-sharp" size={14} color={Colors.primary} />
            <Text style={styles.locationPillText} numberOfLines={1}>
              {selectedLocation}
            </Text>
            <Ionicons name="chevron-down" size={14} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Search input */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={Colors.textSecondary} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search experiences in ${selectedLocation}...`}
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={16} color={Colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Categories scroll */}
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

        {/* Sort Bar */}
        <View style={styles.sortBar}>
          <Text style={styles.sortLabel}>SORT BY:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortScroll}>
            {SORT_OPTIONS.map((sort) => {
              const isSelected = selectedSort === sort.id;
              return (
                <TouchableOpacity
                  key={sort.id}
                  style={[styles.sortChip, isSelected && styles.sortChipActive]}
                  onPress={() => setSelectedSort(sort.id)}
                >
                  <Text style={[styles.sortChipText, isSelected && styles.sortChipTextActive]}>
                    {sort.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Main Results Content */}
      <ScrollView
        style={styles.resultsScroll}
        contentContainerStyle={styles.resultsContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
      >
        <View style={styles.summaryBar}>
          <Text style={styles.summaryText}>
            Showing <Text style={{ fontWeight: "700" }}>{experiences.length}</Text> authentic {experiences.length === 1 ? "experience" : "experiences"} in{" "}
            <Text style={{ fontWeight: "700", color: Colors.primary }}>{selectedLocation}</Text>
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Fetching verified local listings...</Text>
          </View>
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchExperiences} />
        ) : experiences.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="location-outline" size={36} color={Colors.textSecondary} />
            </View>
            <Text style={styles.emptyTitle}>No experiences found in this location.</Text>
            <Text style={styles.emptySubtitle}>
              We do not display unverified or unrelated destination content. You can explore another destination with active local insiders.
            </Text>
            <TouchableOpacity
              style={styles.changeLocBtn}
              onPress={() => setLocationModalVisible(true)}
            >
              <Ionicons name="map-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.changeLocBtnText}>Change Location</Text>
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
              onPress={(id) => (router as any).push(`/experience/${id}`)}
            />
          ))
        )}
      </ScrollView>

      {/* Location Selector Modal */}
      <LocationSelectorModal
        visible={locationModalVisible}
        onClose={() => setLocationModalVisible(false)}
        selectedLocation={selectedLocation}
        onSelectLocation={(loc) => setSelectedLocation(loc.name)}
      />

      {/* Bottom Nav */}
      <TouristBottomNav activeTab="explore" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingTop: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.four,
    marginBottom: Spacing.two,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  locationPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    borderRadius: BorderRadius.round,
    maxWidth: 180,
    gap: 4,
  },
  locationPillText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.four,
    marginBottom: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: 9,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  categoryScroll: {
    paddingHorizontal: Spacing.four,
    gap: 8,
    paddingBottom: Spacing.two,
  },
  sortBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.one,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  sortLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    marginRight: 8,
  },
  sortScroll: {
    gap: 6,
  },
  sortChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortChipActive: {
    backgroundColor: Colors.forestGreen,
    borderColor: Colors.forestGreen,
  },
  sortChipText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  sortChipTextActive: {
    color: Colors.textOnPrimary,
    fontWeight: "700",
  },
  resultsScroll: {
    flex: 1,
  },
  resultsContent: {
    padding: Spacing.four,
    paddingBottom: Spacing.six,
  },
  summaryBar: {
    marginBottom: Spacing.three,
  },
  summaryText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  loadingBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.eight,
  },
  loadingText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: Spacing.two,
  },
  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.six,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.two,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.three,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    textAlign: "center",
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: Spacing.four,
    maxWidth: 290,
  },
  changeLocBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.forestGreen,
    paddingHorizontal: Spacing.four,
    paddingVertical: 10,
    borderRadius: BorderRadius.medium,
  },
  changeLocBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
});
