import { useEffect, useState } from "react";
import {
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
import { Loading } from "@/components/Loading";
import { itineraryService, type Itinerary } from "@/services/itineraryService";
import { Colors, Shadow, Spacing } from "@/constants/theme";

export default function ItineraryScreen() {
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  const loadItineraries = async () => {
    try {
      setLoading(true);
      const data = await itineraryService.list();
      setItineraries(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load itineraries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItineraries();
  }, []);

  const handleCreate = () => {
    (router as any).push("/itinerary/new");
  };

  if (loading) return <Loading />;

  if (error) return <ErrorMessage message={error} />;

  if (itineraries.length === 0) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <EmptyState
          title="No itineraries yet"
          subtitle="Create your first trip plan"
        />
        <View style={styles.createContainer}>
          <Button
            title="Create itinerary"
            onPress={() => (router as any).push("/itinerary/new")}
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>My Itineraries</Text>

      {itineraries.map((itin) => (
        <TouchableOpacity
          key={itin._id}
          style={styles.itineraryCard}
          onPress={() => (router as any).push(`/itinerary/${itin._id}`)}
        >
          <Text style={styles.itineraryName}>{itin.name}</Text>
          <Text style={styles.itineraryMeta}>
            {itin.city || "No city set"} • {itin.items.length} experiences
          </Text>
        </TouchableOpacity>
      ))}

      <View style={styles.createContainer}>
        <Button title="Create itinerary" onPress={handleCreate} />
      </View>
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
  itineraryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Spacing.four,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    ...Shadow.medium,
  },
  itineraryName: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.text,
  },
  itineraryMeta: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.half,
  },
  createContainer: {
    marginTop: Spacing.four,
  },
});


