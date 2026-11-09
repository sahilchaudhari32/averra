import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { ExperienceCard } from "@/components/ExperienceCard";
import { Loading } from "@/components/Loading";
import { TouristBottomNav } from "@/components/TouristBottomNav";
import { favouriteService } from "@/services/favouriteService";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";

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
      setError(err?.response?.data?.message || "Failed to load saved experiences");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavourites();
  }, []);

  const handleRemove = async (expId: string) => {
    try {
      await favouriteService.remove(expId);
      setFavourites((prev) =>
        prev.filter((f) => {
          const id = f.experienceId?._id || f.experienceId;
          return id !== expId;
        })
      );
    } catch {
      // ignore
    }
  };

  return (
    <View style={styles.screenWrapper}>
      <View style={styles.header}>
        <Text style={styles.brandTitle}>AVERRA</Text>
        <Text style={styles.screenTitle}>Saved Experiences</Text>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : favourites.length === 0 ? (
          <EmptyState
            title="No Saved Experiences"
            subtitle="When you discover experiences you love, tap the heart icon to save them for later."
            actionTitle="Explore Experiences"
            onAction={() => (router as any).push("/explore")}
          />
        ) : (
          <View style={styles.list}>
            {favourites.map((fav) => {
              const exp: any = fav.experienceId || fav;
              if (!exp || !exp._id) return null;

              return (
                <View key={fav._id || exp._id} style={styles.cardWrapper}>
                  <ExperienceCard
                    id={exp._id}
                    title={exp.title}
                    category={exp.category}
                    price={exp.price}
                    currency={exp.currency}
                    priceUnit={exp.priceUnit}
                    durationMinutes={exp.durationMinutes}
                    neighbourhood={exp.neighbourhood}
                    city={exp.city}
                    image={exp.media?.[0]?.url || exp.images?.[0] || ""}
                    hostName={exp.hostId?.name || exp.host?.name}
                    ratingAverage={exp.ratingAverage}
                    ratingCount={exp.ratingCount}
                    isDemo={exp.isDemo}
                    onPress={(id) => (router as any).push(`/experience/${id}`)}
                  />

                  <TouchableOpacity
                    style={styles.removePill}
                    onPress={() => handleRemove(exp._id)}
                  >
                    <Ionicons name="trash-outline" size={14} color={Colors.error} />
                    <Text style={styles.removeText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <TouristBottomNav currentTab="saved" />
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingTop: 48,
    paddingBottom: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  brandTitle: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 2,
    color: Colors.primary,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
    marginTop: 2,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: 90,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  list: {
    gap: Spacing.three,
  },
  cardWrapper: {
    position: "relative",
  },
  removePill: {
    position: "absolute",
    top: Spacing.two,
    right: Spacing.two,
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
  removeText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.error,
  },
});
