import { useState, useEffect, useCallback } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { ExperienceCard } from "@/components/ExperienceCard";
import { Loading } from "@/components/Loading";
import { experienceService, type Experience } from "@/services/experienceService";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { useRouter } from "expo-router";

const CATEGORIES = [
  "culture",
  "food",
  "adventure",
  "workshop",
  "neighbourhood",
  "wellness",
  "nightlife",
];

export default function DiscoverScreen() {
  const router = useRouter();
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const fetchExperiences = useCallback(async () => {
    try {
      setLoading(true);
      const response = await experienceService.list({
        category: selectedCategory || undefined,
        page: 1,
        limit: 20,
        sort: "newest",
      });
      setExperiences(response.experiences);
      setError("");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load experiences");
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchExperiences();
  }, [fetchExperiences]);

  const handleRefresh = () => {
    fetchExperiences();
  };

  if (loading) return <Loading />;

  if (error) {
    return <ErrorMessage message={error} onRetry={handleRefresh} />;
  }

  if (experiences.length === 0) {
    return (
      <EmptyState
        title="No experiences found"
        subtitle="Try adjusting your search or filters"
      />
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <Text style={styles.appName}>LocalLens</Text>
        <Text style={styles.appTagline}>
          Authentic local experiences beyond major attractions
        </Text>
      </View>

      <View style={styles.filtersContainer}>
        <Text style={styles.filterTitle}>Category</Text>
        <View style={styles.categoryList}>
          <Chip
            label="All"
            selected={!selectedCategory}
            onPress={() => setSelectedCategory(null)}
          />
          {CATEGORIES.map((cat) => (
            <Chip
              key={cat}
              label={cat.charAt(0).toUpperCase() + cat.slice(1)}
              selected={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
            />
          ))}
        </View>
      </View>

      <FlatList
        data={experiences}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <ExperienceCard
            id={item._id}
            title={item.title}
            category={item.category}
            price={item.price}
            currency={item.currency}
            durationMinutes={item.durationMinutes}
            neighbourhood={item.neighbourhood || item.city}
            city={item.city}
            image={item.images?.[0] || ""}
            hostName={item.host?.name}
            onPress={(id) => (router as any).push(`/experience/${id}`)}
          />
        )}
        contentContainerStyle={styles.flatListContent}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
  },
  header: {
    marginBottom: Spacing.four,
  },
  appName: {
    fontSize: 28,
    fontWeight: 700,
    color: Colors.primary,
  },
  appTagline: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.half,
  },
  filtersContainer: {
    marginBottom: Spacing.four,
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: Colors.textSecondary,
    marginBottom: Spacing.three,
  },
  categoryList: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  flatListContent: {
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
});
