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
import { experienceService, type Experience } from "@/services/experienceService";
import { Colors, Shadow, Spacing } from "@/constants/theme";

export default function HostDashboardScreen() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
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

  const statusColor = (status: string) => {
    switch (status) {
      case "pending": return Colors.warning;
      case "approved": return Colors.success;
      case "rejected": return Colors.error;
      case "inactive": return Colors.textMuted;
      default: return Colors.textSecondary;
    }
  };

  if (loading) return <Loading />;

  if (error) return <ErrorMessage message={error} />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Host Dashboard</Text>
      <Text style={styles.subtitle}>
        Manage your experiences and booking requests
      </Text>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{experiences.length}</Text>
          <Text style={styles.statLabel}>Total listings</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {experiences.filter((e) => e.status === "approved").length}
          </Text>
          <Text style={styles.statLabel}>Approved</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {experiences.filter((e) => e.status === "pending").length}
          </Text>
          <Text style={styles.statLabel}>Pending review</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <Button
          title="Create experience"
          onPress={() => (router as any).push("/host/experiences/new")}
        />
      </View>

      <Text style={styles.sectionTitle}>My Experiences</Text>

      {experiences.length === 0 ? (
        <EmptyState
          title="No experiences yet"
          subtitle="Create your first listing to start hosting"
        />
      ) : (
        experiences.map((exp) => (
          <View key={exp._id} style={styles.experienceCard}>
            <View style={styles.experienceHeader}>
              <Text style={styles.experienceTitle}>{exp.title}</Text>
              <Text style={[styles.statusChip, { color: statusColor(exp.status) }]}>
                {exp.status.charAt(0).toUpperCase() + exp.status.slice(1)}
              </Text>
            </View>
            <View style={styles.experienceMeta}>
              <Text style={styles.metaLabel}>Category</Text>
              <Text style={styles.metaValue}>{exp.category}</Text>
            </View>
            <View style={styles.experienceMeta}>
              <Text style={styles.metaLabel}>Price</Text>
              <Text style={styles.metaValue}>
                {exp.currency} {exp.price}
              </Text>
            </View>
            {exp.status === "rejected" && exp.rejectionReason && (
              <View style={styles.rejectionBox}>
                <Text style={styles.rejectionText}>
                  Rejected: {exp.rejectionReason}
                </Text>
              </View>
            )}
            <View style={styles.experienceActions}>
              <Button
                title="Edit"
                variant="outline"
                onPress={() =>
                  (router as any).push(`/host/experiences/${exp._id}/edit`)
                }
              />
            </View>
          </View>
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
  title: {
    fontSize: 24,
    fontWeight: 700,
    color: Colors.text,
    marginBottom: Spacing.half,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.four,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Spacing.four,
    padding: Spacing.four,
    alignItems: "center",
    ...Shadow.light,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 700,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.half,
  },
  actionRow: {
    marginBottom: Spacing.four,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.text,
    marginBottom: Spacing.three,
  },
  experienceCard: {
    backgroundColor: Colors.surface,
    borderRadius: Spacing.four,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    ...Shadow.medium,
  },
  experienceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.three,
  },
  experienceTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.text,
  },
  statusChip: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
  },
  experienceMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  metaLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  metaValue: {
    fontSize: 13,
    fontWeight: 600,
    color: Colors.text,
  },
  rejectionBox: {
    backgroundColor: Colors.errorLight,
    borderRadius: Spacing.two,
    padding: Spacing.three,
    marginVertical: Spacing.three,
  },
  rejectionText: {
    fontSize: 12,
    color: Colors.error,
  },
  experienceActions: {
    marginTop: Spacing.three,
  },
});
