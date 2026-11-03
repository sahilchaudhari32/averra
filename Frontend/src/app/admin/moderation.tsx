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
import { adminService } from "@/services/reportService";
import { Colors, Shadow, Spacing } from "@/constants/theme";

export default function AdminModerationScreen() {
  const [experiences, setExperiences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("pending");

  const loadExperiences = async () => {
    try {
      setLoading(true);
      const data = await adminService.getModerationQueue(statusFilter);
      setExperiences(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExperiences();
  }, [statusFilter]);

  const handleModerate = async (
    id: string,
    action: "approve" | "reject" | "deactivate"
  ) => {
    try {
      await adminService.moderateExperience(id, action);
      setExperiences((prev) => prev.filter((e) => e._id !== id));
    } catch (err: any) {
      setError(err?.response?.data?.message || "Moderation action failed");
    }
  };

  if (loading) return <Loading />;

  if (error) return <ErrorMessage message={error} />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Moderation Queue</Text>

      <View style={styles.filterBar}>
        {["pending", "approved", "rejected", "inactive"].map((s) => (
          <TouchableOpacity
            key={s}
            style={[
              styles.filterChip,
              statusFilter === s && styles.filterChipActive,
            ]}
            onPress={() => setStatusFilter(s)}
          >
            <Text style={[styles.filterText, statusFilter === s && styles.filterTextActive]}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {experiences.length === 0 ? (
        <EmptyState
          title="No listings to review"
          subtitle={statusFilter === "pending"
            ? "All experiences are up to date"
            : "No experiences with this status"}
        />
      ) : (
        experiences.map((exp) => (
          <View key={exp._id} style={styles.experienceCard}>
            <View style={styles.experienceHeader}>
              <Text style={styles.experienceTitle}>{exp.title}</Text>
              <Text style={styles.experienceCity}>
                {exp.city}
              </Text>
            </View>
            <View style={styles.experienceHost}>
              <Text style={styles.hostLabel}>Host:</Text>
              <Text style={styles.hostValue}>
                {exp.hostId?.name || exp.hostId || "Unknown"}
              </Text>
            </View>
            <View style={styles.actionButtons}>
              {statusFilter === "pending" && (
                <>
                  <Button
                    title="Approve"
                    variant="primary"
                    onPress={() => handleModerate(exp._id, "approve")}
                  />
                  <Button
                    title="Reject"
                    variant="outline"
                    onPress={() => {
                      const reason = window?.prompt("Rejection reason:");
                      handleModerate(exp._id, "reject");
                    }}
                  />
                </>
              )}
              {statusFilter === "approved" && (
                <Button
                  title="Deactivate"
                  variant="danger"
                  onPress={() => handleModerate(exp._id, "deactivate")}
                />
              )}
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
    marginBottom: Spacing.four,
  },
  filterBar: {
    flexDirection: "row",
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  filterChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.five,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: 600,
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.textOnPrimary,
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
    marginBottom: Spacing.three,
  },
  experienceTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.text,
  },
  experienceCity: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  experienceHost: {
    marginBottom: Spacing.three,
  },
  hostLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  hostValue: {
    fontSize: 14,
    fontWeight: 600,
    color: Colors.text,
  },
  actionButtons: {
    flexDirection: "row",
    gap: Spacing.three,
  },
});


