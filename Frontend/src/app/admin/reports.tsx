import { useEffect, useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { AdminHeaderNav } from "@/components/AdminHeaderNav";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Input } from "@/components/Input";
import { Loading } from "@/components/Loading";
import { adminService, type ReportItem } from "@/services/adminService";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function AdminReportsScreen() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [newStatus, setNewStatus] = useState<"resolved" | "dismissed">("resolved");
  const [adminNote, setAdminNote] = useState("");
  const [updating, setUpdating] = useState(false);

  const loadReports = async () => {
    try {
      setLoading(true);
      const data = await adminService.listReports();
      setReports(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const openActionModal = (report: ReportItem, status: "resolved" | "dismissed") => {
    setSelectedReport(report);
    setNewStatus(status);
    setAdminNote(report.adminNote || "");
  };

  const handleUpdateStatus = async () => {
    if (!selectedReport) return;
    setUpdating(true);

    try {
      await adminService.updateReportStatus(
        selectedReport._id,
        newStatus,
        adminNote.trim()
      );
      setReports((prev) =>
        prev.map((r) =>
          r._id === selectedReport._id
            ? { ...r, status: newStatus, adminNote: adminNote.trim() }
            : r
        )
      );
      setSelectedReport(null);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to update report status.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <SafeAreaView style={[styles.screenWrapper, { backgroundColor: Colors.surface }]} edges={["top"]}>
      <AdminHeaderNav activeSection="reports" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.banner}>
          <Text style={styles.title}>Community Content Reports</Text>
          <Text style={styles.subtitle}>
            Investigate reports of inaccurate descriptions, safety concerns, or community policy violations.
          </Text>
        </View>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : reports.length === 0 ? (
          <EmptyState
            title="No Content Reports"
            subtitle="Great! There are no outstanding reports or violations flagged."
          />
        ) : (
          reports.map((report) => {
            const isResolved = report.status === "resolved" || report.status === "dismissed";

            return (
              <View key={report._id} style={styles.reportCard}>
                <View style={styles.reportHeader}>
                  <View style={styles.headerLeft}>
                    <View style={styles.targetPill}>
                      <Text style={styles.targetText}>
                        Target: {report.targetType.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.reportReason}>{report.reason}</Text>
                  </View>

                  <View
                    style={[
                      styles.statusPill,
                      report.status === "resolved"
                        ? styles.statusResolved
                        : report.status === "dismissed"
                        ? styles.statusDismissed
                        : styles.statusOpen,
                    ]}
                  >
                    <Text style={styles.statusText}>{report.status.toUpperCase()}</Text>
                  </View>
                </View>

                {report.details ? (
                  <Text style={styles.reportDetails}>"{report.details}"</Text>
                ) : null}

                <View style={styles.reporterStrip}>
                  <Ionicons name="person-outline" size={13} color={Colors.textSecondary} />
                  <Text style={styles.reporterText}>
                    Reported by: {report.reporterId?.name || "User"}{" "}
                    {report.reporterId?.email ? `(${report.reporterId.email})` : ""}
                  </Text>
                </View>

                {report.adminNote ? (
                  <View style={styles.adminNoteBox}>
                    <Text style={styles.adminNoteLabel}>Admin Note:</Text>
                    <Text style={styles.adminNoteContent}>{report.adminNote}</Text>
                  </View>
                ) : null}

                {!isResolved && (
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={styles.resolveBtn}
                      onPress={() => openActionModal(report, "resolved")}
                    >
                      <Ionicons name="checkmark-circle-outline" size={15} color="#FFFFFF" />
                      <Text style={styles.resolveBtnText}>Mark Resolved</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.dismissBtn}
                      onPress={() => openActionModal(report, "dismissed")}
                    >
                      <Text style={styles.dismissBtnText}>Dismiss</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Modal for adding resolution notes */}
      <Modal visible={!!selectedReport} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {newStatus === "resolved" ? "Resolve Report" : "Dismiss Report"}
            </Text>
            <Text style={styles.modalSubtitle}>
              Add an optional administrative note documenting the action taken.
            </Text>

            <Input
              label="Admin Note"
              value={adminNote}
              onChangeText={setAdminNote}
              multiline
              numberOfLines={3}
              placeholder="e.g. Verified with host, inaccurate pricing has been corrected."
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelModalBtn}
                onPress={() => setSelectedReport(null)}
              >
                <Text style={styles.cancelModalText}>Cancel</Text>
              </TouchableOpacity>
              <Button
                title={newStatus === "resolved" ? "Confirm Resolution" : "Dismiss Report"}
                onPress={handleUpdateStatus}
                loading={updating}
              />
            </View>
          </View>
        </View>
      </Modal>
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
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  banner: {
    marginBottom: Spacing.three,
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
  reportCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.light,
  },
  reportHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.two,
  },
  headerLeft: {
    flex: 1,
    marginRight: Spacing.two,
  },
  targetPill: {
    alignSelf: "flex-start",
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
  },
  targetText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.primary,
  },
  reportReason: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
  },
  statusPill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
  },
  statusOpen: {
    backgroundColor: Colors.warningLight,
  },
  statusResolved: {
    backgroundColor: Colors.successLight,
  },
  statusDismissed: {
    backgroundColor: Colors.surfaceMuted,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  reportDetails: {
    fontSize: 13,
    color: Colors.textPrimary,
    fontStyle: "italic",
    lineHeight: 18,
    marginVertical: Spacing.one,
  },
  reporterStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: Spacing.two,
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  reporterText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  adminNoteBox: {
    backgroundColor: Colors.surfaceMuted,
    padding: Spacing.two,
    borderRadius: BorderRadius.small,
    marginTop: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  adminNoteLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.forestGreen,
    textTransform: "uppercase",
  },
  adminNoteContent: {
    fontSize: 12,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  resolveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.forestGreen,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
  },
  resolveBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  dismissBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  dismissBtnText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.four,
  },
  modalBox: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    padding: Spacing.five,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
  },
  modalSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
    marginBottom: Spacing.three,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  cancelModalBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  cancelModalText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
});

