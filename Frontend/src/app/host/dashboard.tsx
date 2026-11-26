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

import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Loading } from "@/components/Loading";
import { InsiderBottomNav } from "@/components/InsiderBottomNav";
import { experienceService, type Experience } from "@/services/experienceService";
import { bookingService } from "@/services/bookingService";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function HostDashboardScreen() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [bookingsCount, setBookingsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  const loadData = async () => {
    try {
      setLoading(true);
      const [exps, bks] = await Promise.all([
        experienceService.getHostExperiences(),
        bookingService.getHostBookings(),
      ]);
      setExperiences(exps);
      setBookingsCount(bks.filter((b: any) => b.status === "pending").length);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load host dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return { label: "Approved / Live", bg: Colors.successLight, color: Colors.forestGreen };
      case "pending":
        return { label: "Under Moderation", bg: Colors.warningLight, color: Colors.warning };
      case "rejected":
        return { label: "Needs Changes", bg: Colors.errorLight, color: Colors.error };
      case "inactive":
        return { label: "Paused", bg: Colors.surfaceMuted, color: Colors.textSecondary };
      default:
        return { label: status, bg: Colors.surfaceMuted, color: Colors.textSecondary };
    }
  };

  return (
    <SafeAreaView style={[styles.screenWrapper, { backgroundColor: Colors.surface }]} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.brandTitle}>AVERRA INSIDER</Text>
          <TouchableOpacity
            style={styles.switchRoleBtn}
            onPress={() => (router as any).push("/discover")}
          >
            <Ionicons name="compass-outline" size={14} color={Colors.primary} />
            <Text style={styles.switchRoleText}>Tourist View</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.screenTitle}>Insider Dashboard</Text>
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
        ) : (
          <>
            {/* Stats Overview Grid */}
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{experiences.length}</Text>
                <Text style={styles.statLabel}>Total Listings</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={[styles.statNumber, { color: Colors.success }]}>
                  {experiences.filter((e) => e.status === "approved").length}
                </Text>
                <Text style={styles.statLabel}>Active & Live</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={[styles.statNumber, { color: Colors.warning }]}>
                  {experiences.filter((e) => e.status === "pending").length}
                </Text>
                <Text style={styles.statLabel}>In Review</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={[styles.statNumber, { color: Colors.primaryLight }]}>
                  {bookingsCount}
                </Text>
                <Text style={styles.statLabel}>Pending Requests</Text>
              </View>
            </View>

            {/* Quick Actions */}
            <View style={styles.actionBanner}>
              <View style={styles.actionBannerTextCol}>
                <Text style={styles.actionBannerTitle}>Share a New Heritage Journey</Text>
                <Text style={styles.actionBannerSubtitle}>
                  Submit an authentic local experience for travelers in your city.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.createBtn}
                onPress={() => (router as any).push("/host/experiences/new")}
              >
                <Ionicons name="add" size={16} color="#FFFFFF" />
                <Text style={styles.createBtnText}>New Listing</Text>
              </TouchableOpacity>
            </View>

            {/* Listings Section */}
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeading}>My Experience Listings</Text>
              <TouchableOpacity onPress={() => (router as any).push("/host/experiences")}>
                <Text style={styles.viewAllText}>View All →</Text>
              </TouchableOpacity>
            </View>

            {experiences.length === 0 ? (
              <EmptyState
                title="No Listings Yet"
                subtitle="Start offering unique local food, heritage, or craft tours."
                actionTitle="Create Your First Experience"
                onAction={() => (router as any).push("/host/experiences/new")}
              />
            ) : (
              experiences.map((exp) => {
                const badge = getStatusBadge(exp.status);
                return (
                  <View key={exp._id} style={styles.expCard}>
                    <View style={styles.expHeader}>
                      <View style={styles.expTitleCol}>
                        <Text style={styles.expTitle}>{exp.title}</Text>
                        <Text style={styles.expCity}>
                          {exp.city} • {exp.category}
                        </Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                        <Text style={[styles.statusBadgeText, { color: badge.color }]}>
                          {badge.label}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.expMetaRow}>
                      <Text style={styles.expPrice}>
                        {exp.currency} {exp.price.toLocaleString("en-IN")}{" "}
                        <Text style={styles.expPriceUnit}>
                          {exp.priceUnit ? `/ ${exp.priceUnit}` : "/ person"}
                        </Text>
                      </Text>
                      <Text style={styles.expDuration}>
                        {Math.round(exp.durationMinutes / 60)} hours
                      </Text>
                    </View>

                    {exp.status === "rejected" && exp.rejectionReason ? (
                      <View style={styles.rejectionNotice}>
                        <Ionicons name="alert-circle" size={14} color={Colors.error} />
                        <Text style={styles.rejectionText}>
                          Feedback: {exp.rejectionReason}
                        </Text>
                      </View>
                    ) : null}

                    <View style={styles.expCardActions}>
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
          </>
        )}
      </ScrollView>

      <InsiderBottomNav currentTab="dashboard" />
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
  headerTop: {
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
  switchRoleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  switchRoleText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.primary,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
    marginTop: 4,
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
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  statCard: {
    flex: 1,
    minWidth: "46%",
    backgroundColor: Colors.surface,
    padding: Spacing.three,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    ...Shadow.light,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.primary,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "600",
    textTransform: "uppercase",
    marginTop: 2,
  },
  actionBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.deepForest,
    borderRadius: BorderRadius.large,
    padding: Spacing.four,
    marginBottom: Spacing.four,
  },
  actionBannerTextCol: {
    flex: 1,
    marginRight: Spacing.two,
  },
  actionBannerTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.warmCream,
  },
  actionBannerSubtitle: {
    fontSize: 12,
    color: Colors.warmCream,
    opacity: 0.85,
    marginTop: 2,
  },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.forestGreen,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: BorderRadius.medium,
  },
  createBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.three,
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: "800",
    color: Colors.text,
  },
  viewAllText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: "600",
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
  expTitleCol: {
    flex: 1,
    marginRight: Spacing.two,
  },
  expTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  expCity: {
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
  expMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
    borderColor: Colors.borderLight,
  },
  expPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
  },
  expPriceUnit: {
    fontSize: 11,
    fontWeight: "400",
    color: Colors.textSecondary,
  },
  expDuration: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  rejectionNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.errorLight,
    padding: Spacing.two,
    borderRadius: BorderRadius.small,
    marginTop: Spacing.two,
  },
  rejectionText: {
    fontSize: 11,
    color: Colors.error,
    flex: 1,
  },
  expCardActions: {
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
    paddingVertical: 4,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  previewBtnText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.primary,
  },
});
