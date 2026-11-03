import { useEffect, useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { ExperienceCard } from "@/components/ExperienceCard";
import { Loading } from "@/components/Loading";
import { favouriteService } from "@/services/favouriteService";
import { Colors, Spacing } from "@/constants/theme";

export default function SavedScreen() {
  const [favourites, setFavourites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  const loadFavourites = async () => {
    try {
      setLoading(true);
      const data = await favouriteService.list();
      setFavourites(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load favourites");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavourites();
  }, []);

  const handleRemove = async (experienceId: string) => {
    try {
      await favouriteService.remove(experienceId);
      setFavourites((prev) => prev.filter((f) => f.experienceId !== experienceId));
    } catch {
      // ignore
    }
  };

  if (loading) return <Loading />;

  if (error) return <ErrorMessage message={error} />;

  if (favourites.length === 0) {
    return (
      <EmptyState
        title="No saved experiences"
        subtitle="Experiences you save will appear here"
      />
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Saved</Text>

      <FlatList
        data={favourites}
        keyExtractor={(item) => item._id || item.experienceId}
        renderItem={({ item }) => {
          const exp: any = item.experienceId || item;
          return (
            <View style={styles.cardContainer} key={exp._id}>
              <ExperienceCard
                id={exp._id}
                title={exp.title}
                category={exp.category}
                price={exp.price}
                currency={exp.currency}
                durationMinutes={exp.durationMinutes}
                neighbourhood={exp.neighbourhood || exp.city}
                city={exp.city}
                image={exp.images?.[0] || ""}
                hostName={exp.host?.name}
                onPress={(id) => (router as any).push(`/experience/${id}`)}
              />
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemove(exp._id)}
              >
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          );
        }}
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
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
  },
  title: {
    fontSize: 24,
    fontWeight: 700,
    color: Colors.text,
    marginBottom: Spacing.four,
  },
  cardContainer: {
    marginBottom: Spacing.four,
    position: "relative",
  },
  removeButton: {
    position: "absolute",
    top: Spacing.two,
    right: Spacing.two,
    backgroundColor: Colors.error,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.two,
  },
  removeText: {
    fontSize: 10,
    fontWeight: 700,
    color: Colors.textOnPrimary,
  },
  flatListContent: {
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
});
