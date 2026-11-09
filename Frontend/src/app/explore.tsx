import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "@/context/AuthContext";
import { locationService, type Location as AverraLocation } from "@/services/locationService";
import { Colors, Spacing, BorderRadius, Shadow } from "@/constants/theme";

const FILTER_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "nature", label: "Nature" },
  { id: "waterfalls", label: "Waterfalls" },
  { id: "mountains", label: "Mountains" },
  { id: "beaches", label: "Beaches" },
  { id: "lakes", label: "Lakes" },
  { id: "adventure", label: "Adventure" },
  { id: "historical", label: "Historical" },
  { id: "cultural", label: "Cultural" },
  { id: "food", label: "Food" },
  { id: "photography", label: "Photography" },
];

const DISTANCE_FILTERS = [
  { id: "5km", label: "5 km" },
  { id: "10km", label: "10 km" },
  { id: "25km", label: "25 km" },
  { id: "50km", label: "50 km" },
  { id: "100km", label: "100 km" },
];

const SORT_OPTIONS = [
  { id: "newest", label: "Newly Discovered" },
  { id: "likes", label: "Most Liked" },
  { id: "saves", label: "Most Saved" },
  { id: "reviews", label: "Most Reviewed" },
  { id: "trending", label: "Trending" },
];

export default function ExploreScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDistance, setSelectedDistance] = useState("50km");
  const [selectedSort, setSelectedSort] = useState("newest");
  const [locations, setLocations] = useState<AverraLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadLocations = useCallback(async () => {
    setLoading(true);
    try {
      const result = await locationService.getLocations({
        page: 1,
        limit: 30,
        category: selectedCategory !== "all" ? selectedCategory : undefined,
      });
      setLocations(result.locations);
    } catch (err) {
      console.error("Failed to load locations:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  const onRefresh = () => {
    setRefreshing(true);
    loadLocations();
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadLocations();
      return;
    }
    setLoading(true);
    try {
      const result = await locationService.searchLocations({
        query: searchQuery,
        limit: 30,
      });
      setLocations(result.locations);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: AverraLocation }) => (
    <TouchableOpacity
      style={styles.locationCard}
      onPress={() => (router as any).push(`/location/${item._id || item.id}`)}
    >
      <View style={styles.cardImage}>
        {item.images && item.images.length > 0 ? (
          <Image
            source={{ uri: item.images[0].url }}
            style={styles.cardImageItem}
          />
        ) : (
          <View style={styles.cardImagePlaceholder}>
            <Ionicons name="location-outline" size={24} color={Colors.textSecondary} />
          </View>
        )}
        {item.verificationStatus === "verified" && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
            <Text style={styles.verifiedText}>Verified</Text>
          </View>
        )}
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.name}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardMetaItem}>{item.countryName}</Text>
          <Text style={styles.cardMetaItem}>{item.category}</Text>
        </View>
        {item.description && (
          <Text style={styles.cardDescription}>{item.description}</Text>
        )}
        <View style={styles.cardFooter}>
          <Text style={styles.cardCount}>
            <Ionicons name="pin-outline" size={14} color={Colors.textSecondary} />
            {item.saveCount} saved
          </Text>
          <Text style={styles.cardCount}>
            <Ionicons name="star-outline" size={14} color={Colors.accent} />
            {item.ratingAverage?.toFixed(1) || "0.0"}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <ReactNativeRefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
          />
        }
      >
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={20} color={Colors.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search destinations, hidden gems..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
            />
            <TouchableOpacity
              style={styles.searchButton}
              onPress={handleSearch}
            >
              <Ionicons name="locate-outline" size={20} color={Colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Category Filter */}
        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Category</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {FILTER_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.filterChip,
                  selectedCategory === cat.id && styles.filterChipActive,
                ]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[
                  styles.filterChipText,
                  selectedCategory === cat.id && styles.filterChipTextActive,
                ]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Distance Filter */}
        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Distance</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {DISTANCE_FILTERS.map((dist) => (
              <TouchableOpacity
                key={dist.id}
                style={[
                  styles.filterChip,
                  selectedDistance === dist.id && styles.filterChipActive,
                ]}
                onPress={() => setSelectedDistance(dist.id)}
              >
                <Text style={[
                  styles.filterChipText,
                  selectedDistance === dist.id && styles.filterChipTextActive,
                ]}>
                  {dist.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Sort Filter */}
        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Sort By</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.filterChip,
                  selectedSort === opt.id && styles.filterChipActive,
                ]}
                onPress={() => setSelectedSort(opt.id)}
              >
                <Text style={[
                  styles.filterChipText,
                  selectedSort === opt.id && styles.filterChipTextActive,
                ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Results */}
        <View style={styles.resultsSection}>
          <Text style={styles.resultsTitle}>
            {locations.length} Discoveries
          </Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
          ) : locations.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="location-outline" size={48} color={Colors.textSecondary} />
              <Text style={styles.emptyTitle}>No discoveries found</Text>
              <Text style={styles.emptySub}>
                Try adjusting your filters or search terms.
              </Text>
            </View>
          ) : (
            <FlatList
              data={locations}
              renderItem={renderItem}
              keyExtractor={(item) => item._id || item.id || item.name}
              contentContainerStyle={styles.flatListContent}
            />
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/discover")}
        >
          <Ionicons name="compass-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Explore</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navItem, styles.navItemActive]}
          onPress={() => (router as any).push("/map")}
        >
          <Ionicons name="map-outline" size={26} color={Colors.primary} />
          <Text style={[styles.navLabel, styles.navLabelActive]}>Map</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/create")}
        >
          <Ionicons name="add-circle-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Create</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/profile")}
        >
          <Ionicons name="person-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

import ReactNative, { RefreshControl as ReactNativeRefreshControl } from "react-native";
import { Image } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
  },
  searchContainer: {
    marginBottom: Spacing.three,
  },
  searchBar: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.large,
    overflow: "hidden",
    ...Shadow.medium,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  searchButton: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    backgroundColor: Colors.primary,
  },
  filterSection: {
    marginBottom: Spacing.three,
  },
  filterTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Spacing.two,
    paddingLeft: 2,
  },
  filterScroll: {
    gap: Spacing.two,
    paddingBottom: 4,
  },
  filterChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.round,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  filterChipTextActive: {
    color: Colors.textOnPrimary,
  },
  resultsSection: {
    marginTop: Spacing.three,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Spacing.three,
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: Spacing.six,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.eight,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginTop: Spacing.three,
    marginBottom: Spacing.one,
  },
  emptySub: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: Spacing.six,
  },
  locationCard: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.large,
    overflow: "hidden",
    marginBottom: Spacing.three,
    ...Shadow.light,
  },
  cardImage: {
    width: 110,
    height: 110,
    position: "relative",
  },
  cardImageItem: {
    width: "100%",
    height: "100%",
  },
  cardImagePlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  verifiedBadge: {
    position: "absolute",
    top: 6,
    left: 6,
    backgroundColor: Colors.forestGreen,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: BorderRadius.round,
    flexDirection: "row",
    gap: Spacing.one,
    alignItems: "center",
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: "700",
  },
  cardContent: {
    flex: 1,
    padding: Spacing.three,
    justifyContent: "space-between",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Spacing.one,
  },
  cardMeta: {
    flexDirection: "row",
    gap: Spacing.three,
    marginBottom: Spacing.two,
  },
  cardMetaItem: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  cardDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
    marginBottom: Spacing.three,
  },
  cardFooter: {
    flexDirection: "row",
    gap: Spacing.four,
  },
  cardCount: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.textSecondary,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
  },
  flatListContent: {
    paddingBottom: Spacing.six,
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: Spacing.two,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 30,
  },
  navItem: {
    alignItems: "center",
    gap: Spacing.one,
    padding: Spacing.two,
  },
  navItemActive: {
  },
  navLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  navLabelActive: {
    color: Colors.primary,
  },
});
