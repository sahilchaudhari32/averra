import { useState, useEffect } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { Button } from "@/components/Button";
import { Loading } from "@/components/Loading";
import { Input } from "@/components/Input";
import { experienceService } from "@/services/experienceService";
import { Colors, Shadow, Spacing } from "@/constants/theme";

const CATEGORIES = [
  "culture",
  "food",
  "adventure",
  "workshop",
  "neighbourhood",
  "wellness",
  "nightlife",
  "other",
];

export default function HostExperiencesScreen() {
  const [experiences, setExperiences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  const loadExperiences = async () => {
    try {
      setLoading(true);
      const data = await experienceService.getHostExperiences();
      setExperiences(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load experiences");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExperiences();
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>My Experiences</Text>
        <Button
          title="+ New experience"
          onPress={() => (router as any).push("/host/experiences/new")}
        />
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}

      {loading ? (
        <View style={styles.loadingContainer}>
          <Loading size="small" />
        </View>
      ) : experiences.length === 0 ? (
        <Text style={styles.emptyText}>
          You haven't created any experiences yet.
        </Text>
      ) : (
        experiences.map((exp) => (
          <TouchableOpacity
            key={exp._id}
            style={styles.experienceCard}
            onPress={() => (router as any).push(`/host/experiences/${exp._id}/edit`)}
          >
            <Text style={styles.experienceTitle}>{exp.title}</Text>
            <Text style={styles.experienceMeta}>
              {exp.category} • {exp.city}
            </Text>
            <Text style={styles.experienceStatus}>
              {exp.status.charAt(0).toUpperCase() + exp.status.slice(1)}
            </Text>
          </TouchableOpacity>
        ))
      )}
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.four,
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    color: Colors.text,
  },
  errorText: {
    fontSize: 14,
    color: Colors.error,
    marginBottom: Spacing.three,
  },
  loadingContainer: {
    padding: Spacing.six,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: Spacing.six,
  },
  experienceCard: {
    backgroundColor: Colors.surface,
    borderRadius: Spacing.four,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    ...Shadow.medium,
  },
  experienceTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.text,
    marginBottom: Spacing.two,
  },
  experienceMeta: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.two,
  },
  experienceStatus: {
    fontSize: 14,
    fontWeight: 600,
    color: Colors.primary,
  },
});


