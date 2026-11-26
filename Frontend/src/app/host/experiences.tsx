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
import { SafeAreaView } from "react-native-safe-area-context";

import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Loading } from "@/components/Loading";
import { InsiderBottomNav } from "@/components/InsiderBottomNav";
import { experienceService, type Experience } from "@/services/experienceService";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function HostExperiencesScreen() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "approved" | "pending" | "rejected">("all");
  const router = useRouter();

  const loadExperiences = async () => {
    try {
      setLoading(true);
      const data = await experienceService.getHostExperiences();
      setExperiences(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load listings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExperiences();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return { label: "Approved", bg: Colors.successLight, color: Colors.forestGreen };
      case "pending":
        return { label: "In Review", bg: Colors.warningLight, color: Colors.warning };
      case "rejected":
        return { label: "Action Needed", bg: Colors.errorLight, color: Colors.error };
      case "inactive":
        return { label: "Paused", bg: Colors.surfaceMuted, color: Colors.textSecondary };
      default:
        return { label: status, bg: Colors.surfaceMuted, color: Colors.textSecondary };
    }
  };

  const filtered = experiences.filter((e) => {
    if (filter === "all") return true;
    return e.status === filter;
  });

  return (
    <SafeAreaView style={[styles.screenWrapper, { backgroundColor: Colors.surface }]} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View>
            <Text style={styles.brandTitle}>AVERRA INSIDER</Text>
            <Text style={styles.screenTitle}>My Listings</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => (router as any).push("/host/experiences/new")}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addBtnText}>New Listing</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Pills */}
        <View style={styles.filterRow}>
          {(["all", "approved", "pending", "rejected"] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.filterChip, filter === tab && styles.filterChipActive]}
              onPress={() => setFilter(tab)}
            >
              <Text style={[styles.filterChipText, filter === tab && styles.filterChipTextActive]}>
                {tab === "all" ? "All" : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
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
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No Listings Found"
            subtitle={
              filter === "all"
                ? "You haven't created any local experience listings yet."
                : `No listings with status: ${filter}`
            }
            actionTitle="+ Create an Experience"
            onAction={() => (router as any).push("/host/experiences/new")}
          />
        ) : (
          filtered.map((exp) => {
            const badge = getStatusBadge(exp.status);
            return (
              <View key={exp._id} style={styles.expCard}>
                <View style={styles.expHeader}>
                  <View style={styles.expHeaderLeft}>
                    <Text style={styles.expTitle}>{exp.title}</Text>
                    <Text style={styles.expMeta}>
                      {exp.city} • {exp.category}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.statusBadgeText, { color: badge.color }]}>
                      {badge.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.expDetailsRow}>
                  <View style={styles.detailItem}>
                    <Ionicons name="cash-outline" size={14} color={Colors.primary} />
                    <Text style={styles.detailText}>
                      {exp.currency} {exp.price.toLocaleString("en-IN")}{" "}
                      <Text style={styles.unitText}>{exp.priceUnit || "person"}</Text>
                    </Text>
                  </View>

                  <View style={styles.detailItem}>
                    <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
                    <Text style={styles.detailText}>
                      {Math.round(exp.durationMinutes / 60)} hrs
                    </Text>
                  </View>

                  <View style={styles.detailItem}>
                    <Ionicons name="people-outline" size={14} color={Colors.textSecondary} />
                    <Text style={styles.detailText}>
                      {exp.minGroupSize}–{exp.maxGroupSize} guests
                    </Text>
                  </View>
                </View>

                {exp.status === "rejected" && exp.rejectionReason ? (
                  <View style={styles.rejectionBox}>
                    <Ionicons name="alert-circle" size={14} color={Colors.error} />
                    <Text style={styles.rejectionText}>
                      Reason: {exp.rejectionReason}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.previewBtn}
                    onPress={() => (router as any).push(`/experience/${exp._id}`)}
                  >
                    <Ionicons name="eye-outline" size={14} color={Colors.primary} />
                    <Text style={styles.previewBtnText}>Public Preview</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <InsiderBottomNav currentTab="listings" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandTitle: {
    fontSize: 12,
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
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.forestGreen,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: BorderRadius.medium,
  },
  addBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
  filterRow: {
    flexDirection: "row",
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  filterChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 5,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.forestGreen,
    borderColor: Colors.forestGreen,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: Colors.textOnPrimary,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: 90,
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
  },
  expCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.four,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.three,
    ...Shadow.light,
  },
  expHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.two,
  },
  expHeaderLeft: {
    flex: 1,
    marginRight: Spacing.two,
  },
  expTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  expMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
    textTransform: "capitalize",
  },
  statusBadge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  expDetailsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.three,
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
    borderColor: Colors.borderLight,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  detailText: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: "600",
  },
  unitText: {
    fontSize: 11,
    fontWeight: "400",
    color: Colors.textSecondary,
  },
  rejectionBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.errorLight,
    padding: Spacing.two,
    borderRadius: BorderRadius.small,
    marginTop: Spacing.two,
  },
  rejectionText: {
    fontSize: 12,
    color: Colors.error,
    flex: 1,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: Spacing.two,
  },
  previewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.two,
    paddingVertical: 5,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  previewBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary,
  },
});
