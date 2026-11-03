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

import { Loading } from "@/components/Loading";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { experienceService, type Experience } from "@/services/experienceService";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";

export default function ExperienceDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const experienceId = (params.id as string) ?? "";

  const [experience, setExperience] = useState<Experience | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (experienceId) {
      loadExperience();
    }
  }, [experienceId]);

  const loadExperience = async () => {
    try {
      setLoading(true);
      const exp = await experienceService.getById(experienceId);
      setExperience(exp);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load experience");
    } finally {
      setLoading(false);
    }
  };

  const handleBook = () => {
    if (!experience) return;
    (router as any).push(`/book/${experience._id}`);
  };

  if (loading) return <Loading />;

  if (error) return <ErrorMessage message={error} />;

  if (!experience) return null;

  return (
    <ScrollView style={styles.container}>
      <Image
        source={{ uri: experience.images?.[0] || "" }}
        style={styles.heroImage}
        resizeMode="cover"
      />

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{experience.title}</Text>
          <TouchableOpacity onPress={handleBook}>
            <Text style={styles.bookText}>Book now</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.metaRow}>
          <Chip label={experience.category} />
          <Text style={styles.metaText}>
            {experience.neighbourhood}, {experience.city}
          </Text>
          <Text style={styles.metaText}>
            {Math.round(experience.durationMinutes / 60)} hrs
          </Text>
          <Text style={styles.price}>
            {experience.currency} {experience.price}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.description}>{experience.description}</Text>

        {experience.summary && (
          <View style={styles.highlightBox}>
            <Text style={styles.highlightLabel}>Host says:</Text>
            <Text style={styles.highlightText}>{experience.summary}</Text>
          </View>
        )}

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>What&apos;s included</Text>
        </View>
        <View style={styles.tagList}>
          {experience.inclusions.map((item, i) => (
            <Chip key={i} label={item} />
          ))}
        </View>

        {experience.requirements && experience.requirements.length > 0 && (
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Requirements</Text>
          </View>
        )}
        <View style={styles.tagList}>
          {experience.requirements.map((item, i) => (
            <Chip key={i} label={item} />
          ))}
        </View>

        <View style={styles.hostSection}>
          <Text style={styles.sectionTitle}>Host</Text>
          <View style={styles.hostRow}>
            <Text style={styles.hostName}>
              {experience.host?.name || "Local Host"}
            </Text>
          </View>
          <Text style={styles.hostBio}>
            {experience.host?.bio ||
              "A local insider sharing authentic experiences."}
          </Text>
        </View>

        <View style={styles.actionContainer}>
          <Button title="Book this experience" onPress={handleBook} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  heroImage: {
    width: "100%",
    height: 280,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.four,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.three,
  },
  title: {
    fontSize: 24,
    fontWeight: 700,
    color: Colors.text,
    flex: 1,
  },
  bookText: {
    fontSize: 14,
    fontWeight: 600,
    color: Colors.primary,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  metaText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  price: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.primary,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: Colors.text,
    marginTop: Spacing.four,
    marginBottom: Spacing.two,
  },
  description: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 22,
    marginBottom: Spacing.three,
  },
  highlightBox: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.medium,
    padding: Spacing.three,
    marginBottom: Spacing.four,
  },
  highlightLabel: {
    fontSize: 12,
    fontWeight: 700,
    color: Colors.primary,
    marginBottom: Spacing.half,
  },
  highlightText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  tagList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },
  hostSection: {
    marginTop: Spacing.four,
    marginBottom: Spacing.six,
  },
  hostRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },
  hostName: {
    fontSize: 16,
    fontWeight: 700,
    color: Colors.text,
  },
  hostBio: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  actionContainer: {
    marginTop: Spacing.three,
  },
});
