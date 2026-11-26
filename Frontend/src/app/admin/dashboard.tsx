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

import { AdminHeaderNav } from "@/components/AdminHeaderNav";
import { Loading } from "@/components/Loading";
import { ErrorMessage } from "@/components/ErrorMessage";
import { adminService, type DashboardStats } from "@/services/adminService";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function AdminDashboardScreen() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await adminService.getStats();
      setStats(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load admin stats");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <SafeAreaView style={[styles.screenWrapper, { backgroundColor: Colors.surface }]} edges={["top"]}>
      <AdminHeaderNav activeSection="overview" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleBanner}>
          <Text style={styles.title}>System Overview</Text>
          <Text style={styles.subtitle}>
            Live database metrics for verified users, experiences, bookings, and reports.
          </Text>
        </View>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : stats ? (
          <>
            {/* Moderation Alert Card if pending items */}
            {stats.pendingModeration > 0 && (
              <TouchableOpacity
                style={styles.alertCard}
                onPress={() => (router as any).push("/admin/moderation")}
              >
                <Ionicons name="time" size={24} color={Colors.warning} />
                <View style={styles.alertCol}>
                  <Text style={styles.alertTitle}>
                    {stats.pendingModeration}{" "}
                    {stats.pendingModeration === 1
                      ? "Experience requires review"
                      : "Experiences require review"}
                  </Text>
                  <Text style={styles.alertSub}>
                    Tap to inspect and approve or reject submissions.
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.warning} />
              </TouchableOpacity>
            )}

            {/* Platform Metrics Grid */}
            <Text style={styles.sectionHeading}>Platform Metrics</Text>
            <View style={styles.grid}>
              <View style={styles.metricCard}>
                <View style={styles.metricIconWrap}>
                  <Ionicons name="people" size={20} color={Colors.primary} />
                </View>
                <Text style={styles.metricNum}>{stats.totalUsers}</Text>
                <Text style={styles.metricLabel}>Total Users</Text>
                <Text style={styles.metricSub}>
                  {stats.totalTourists} Tourists • {stats.totalInsiders} Insiders
                </Text>
              </View>

              <View style={styles.metricCard}>
                <View style={[styles.metricIconWrap, { backgroundColor: Colors.successLight }]}>
                  <Ionicons name="compass" size={20} color={Colors.success} />
                </View>
                <Text style={styles.metricNum}>{stats.totalExperiences}</Text>
                <Text style={styles.metricLabel}>Total Experiences</Text>
                <Text style={styles.metricSub}>
                  {stats.approvedExperiences} Approved • {stats.pendingModeration} Pending
                </Text>
              </View>

              <View style={styles.metricCard}>
                <View style={[styles.metricIconWrap, { backgroundColor: Colors.warningLight }]}>
                  <Ionicons name="calendar" size={20} color={Colors.warning} />
                </View>
                <Text style={styles.metricNum}>{stats.totalBookings}</Text>
                <Text style={styles.metricLabel}>Bookings</Text>
                <Text style={styles.metricSub}>
                  {stats.acceptedBookings} Confirmed • {stats.pendingBookings} Pending
                </Text>
              </View>

              <View style={styles.metricCard}>
                <View style={[styles.metricIconWrap, { backgroundColor: Colors.errorLight }]}>
                  <Ionicons name="flag" size={20} color={Colors.error} />
                </View>
                <Text style={styles.metricNum}>{stats.openReports}</Text>
                <Text style={styles.metricLabel}>Open Reports</Text>
                <Text style={styles.metricSub}>Requires safety assessment</Text>
              </View>
            </View>

            {/* Admin Management Shortcuts */}
            <Text style={styles.sectionHeading}>Admin Workflows</Text>
            <View style={styles.shortcutsList}>
              <TouchableOpacity
                style={styles.shortcutItem}
                onPress={() => (router as any).push("/admin/moderation")}
              >
                <View style={styles.shortcutIconCircle}>
                  <Ionicons name="shield-checkmark-outline" size={20} color={Colors.primary} />
                </View>
                <View style={styles.shortcutTextCol}>
                  <Text style={styles.shortcutTitle}>Experience Moderation Queue</Text>
                  <Text style={styles.shortcutDesc}>
                    Inspect submitted experiences, check real photography attribution & safety
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.shortcutItem}
                onPress={() => (router as any).push("/admin/users")}
              >
                <View style={styles.shortcutIconCircle}>
                  <Ionicons name="people-outline" size={20} color={Colors.primary} />
                </View>
                <View style={styles.shortcutTextCol}>
                  <Text style={styles.shortcutTitle}>User & Insider Management</Text>
                  <Text style={styles.shortcutDesc}>
                    View registered users, inspect identity verification, suspend or reactivate
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.shortcutItem}
                onPress={() => (router as any).push("/admin/reports")}
              >
                <View style={styles.shortcutIconCircle}>
                  <Ionicons name="flag-outline" size={20} color={Colors.primary} />
                </View>
                <View style={styles.shortcutTextCol}>
                  <Text style={styles.shortcutTitle}>Community Content Reports</Text>
                  <Text style={styles.shortcutDesc}>
                    Review user-submitted reports regarding inaccurate information or policy issues
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
    maxWidth: 720,
    width: "100%",
    alignSelf: "center",
  },
  titleBanner: {
    marginBottom: Spacing.four,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceMuted,
    padding: Spacing.three,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.four,
  },
  alertCol: {
    flex: 1,
    marginLeft: Spacing.three,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
  },
  alertSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: Spacing.two,
    marginTop: Spacing.two,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  metricCard: {
    flex: 1,
    minWidth: "46%",
    backgroundColor: Colors.surface,
    padding: Spacing.three,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.light,
  },
  metricIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.two,
  },
  metricNum: {
    fontSize: 26,
    fontWeight: "800",
    color: Colors.primary,
  },
  metricLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
    marginTop: 2,
  },
  metricSub: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  shortcutsList: {
    gap: Spacing.two,
  },
  shortcutItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    padding: Spacing.three,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  shortcutIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.three,
  },
  shortcutTextCol: {
    flex: 1,
  },
  shortcutTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
  },
  shortcutDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
});

