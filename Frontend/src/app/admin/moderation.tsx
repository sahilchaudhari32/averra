import { useEffect, useState } from "react";
import {
  Modal,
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
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Input } from "@/components/Input";
import { Loading } from "@/components/Loading";
import { adminService } from "@/services/adminService";
import { type Experience } from "@/services/experienceService";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function AdminModerationScreen() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("pending");

  // Rejection modal state
  const [rejectingExp, setRejectingExp] = useState<Experience | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [processing, setProcessing] = useState(false);
  const router = useRouter();

  const loadExperiences = async () => {
    try {
      setLoading(true);
      const data = await adminService.getModerationQueue(
        statusFilter === "all" ? undefined : statusFilter
      );
      setExperiences(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load moderation queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExperiences();
  }, [statusFilter]);

  const handleApprove = async (id: string) => {
    try {
      await adminService.moderateExperience(id, "approve");
      setExperiences((prev) =>
        prev.map((e) => (e._id === id ? { ...e, status: "approved" } : e))
      );
      if (statusFilter === "pending") {
        setExperiences((prev) => prev.filter((e) => e._id !== id));
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to approve experience.");
    }
  };

  const handleDeactivate = async (id: string) => {
    try {
      await adminService.moderateExperience(id, "deactivate");
      setExperiences((prev) =>
        prev.map((e) => (e._id === id ? { ...e, status: "inactive" } : e))
      );
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to deactivate experience.");
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectingExp) return;
    if (!rejectionReason.trim()) {
      alert("Please provide a constructive reason for rejection.");
      return;
    }
    setProcessing(true);

    try {
      await adminService.moderateExperience(
        rejectingExp._id,
        "reject",
        rejectionReason.trim()
      );
      setExperiences((prev) =>
        prev.map((e) =>
          e._id === rejectingExp._id
            ? { ...e, status: "rejected", rejectionReason: rejectionReason.trim() }
            : e
        )
      );
      if (statusFilter === "pending") {
        setExperiences((prev) => prev.filter((e) => e._id !== rejectingExp._id));
      }
      setRejectingExp(null);
      setRejectionReason("");
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to reject experience.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.screenWrapper, { backgroundColor: Colors.surface }]} edges={["top"]}>
      <AdminHeaderNav activeSection="moderation" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.banner}>
          <Text style={styles.title}>Experience Moderation</Text>
          <Text style={styles.subtitle}>
            Review submitted local tours to ensure authentic cultural depth, verified pricing, and photo attribution.
          </Text>
        </View>

        {/* Filter bar */}
        <View style={styles.filterBar}>
          {[
            { id: "pending", label: "Pending Review" },
            { id: "approved", label: "Approved" },
            { id: "rejected", label: "Rejected" },
            { id: "all", label: "All" },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.filterChip,
                statusFilter === tab.id && styles.filterChipActive,
              ]}
              onPress={() => setStatusFilter(tab.id)}
            >
              <Text
                style={[
                  styles.filterText,
                  statusFilter === tab.id && styles.filterTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : experiences.length === 0 ? (
          <EmptyState
            title="Moderation Queue Clean"
            subtitle={
              statusFilter === "pending"
                ? "There are no pending experience submissions awaiting review."
                : `No experiences found with status '${statusFilter}'.`
            }
          />
        ) : (
          experiences.map((exp) => {
            const host: any = exp.hostId;
            const hostName = host?.name || (exp as any).host?.name || "Local Insider";
            const isPending = exp.status === "pending";
            const isApproved = exp.status === "approved";

            return (
              <View key={exp._id} style={styles.expCard}>
                <View style={styles.expHeader}>
                  <View style={styles.titleCol}>
                    <Text style={styles.expTitle}>{exp.title}</Text>
                    <Text style={styles.expMeta}>
                      {exp.city} • {exp.category}
                      {exp.neighbourhood ? ` • ${exp.neighbourhood}` : ""}
                    </Text>
                  </View>
                </View>

                {/* Host Info */}
                <View style={styles.hostStrip}>
                  <Ionicons name="person-circle-outline" size={16} color={Colors.primary} />
                  <Text style={styles.hostText}>
                    Submitted by: <Text style={styles.bold}>{hostName}</Text>
                    {host?.email ? ` (${host.email})` : ""}
                  </Text>
                </View>

                {/* Pricing & Duration */}
                <View style={styles.statsStrip}>
                  <Text style={styles.stripItem}>
                    Price: {exp.currency} {exp.price.toLocaleString("en-IN")}{" "}
                    {exp.priceUnit ? `/ ${exp.priceUnit}` : ""}
                  </Text>
                  <Text style={styles.stripItem}>
                    Duration: {Math.round(exp.durationMinutes / 60)} hrs
                  </Text>
                  <Text style={styles.stripItem}>
                    Status: <Text style={styles.bold}>{exp.status.toUpperCase()}</Text>
                  </Text>
                </View>

                {/* Summary / Description */}
                {exp.summary ? (
                  <Text style={styles.summaryText}>"{exp.summary}"</Text>
                ) : null}

                {/* Photo Attribution Info */}
                {(exp.media?.[0]?.photographer || exp.media?.[0]?.photographerName) && (
                  <View style={styles.photoInfo}>
                    <Ionicons name="camera-outline" size={13} color={Colors.textSecondary} />
                    <Text style={styles.photoText}>
                      Photo Attribution: {exp.media[0].photographer || exp.media[0].photographerName}{" "}
                      {exp.media[0].license ? `(${exp.media[0].license})` : ""}
                    </Text>
                  </View>
                )}

                {exp.rejectionReason && (
                  <View style={styles.rejectionBox}>
                    <Text style={styles.rejectionLabel}>Rejection Feedback:</Text>
                    <Text style={styles.rejectionText}>{exp.rejectionReason}</Text>
                  </View>
                )}

                {/* Actions */}
                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={styles.previewBtn}
                    onPress={() => (router as any).push(`/experience/${exp._id}`)}
                  >
                    <Ionicons name="eye-outline" size={14} color={Colors.primary} />
                    <Text style={styles.previewBtnText}>Inspect Details</Text>
                  </TouchableOpacity>

                  {isPending && (
                    <View style={styles.decisionBtns}>
                      <TouchableOpacity
                        style={styles.approveBtn}
                        onPress={() => handleApprove(exp._id)}
                      >
                        <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                        <Text style={styles.approveBtnText}>Approve</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.rejectBtn}
                        onPress={() => {
                          setRejectingExp(exp);
                          setRejectionReason("");
                        }}
                      >
                        <Ionicons name="close" size={16} color={Colors.error} />
                        <Text style={styles.rejectBtnText}>Reject</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {isApproved && (
                    <TouchableOpacity
                      style={styles.deactivateBtn}
                      onPress={() => handleDeactivate(exp._id)}
                    >
                      <Text style={styles.deactivateBtnText}>Deactivate Listing</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Reject Dialog Modal */}
      <Modal visible={!!rejectingExp} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Reject Experience Submission</Text>
            <Text style={styles.modalSubtitle}>
              Provide specific feedback so the local insider knows what needs correction.
            </Text>

            <Input
              label="Reason for Rejection *"
              value={rejectionReason}
              onChangeText={setRejectionReason}
              multiline
              numberOfLines={4}
              placeholder="e.g. Please clarify exact meeting coordinates and attach authentic photography."
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelModalBtn}
                onPress={() => setRejectingExp(null)}
              >
                <Text style={styles.cancelModalText}>Cancel</Text>
              </TouchableOpacity>
              <Button
                title="Confirm Rejection"
                variant="outline"
                onPress={handleConfirmReject}
                loading={processing}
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
    lineHeight: 18,
  },
  filterBar: {
    flexDirection: "row",
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  filterChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.forestGreen,
    borderColor: Colors.forestGreen,
  },
  filterText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.textOnPrimary,
  },
  expCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.light,
  },
  expHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.two,
  },
  titleCol: {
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
  hostStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: Spacing.two,
  },
  hostText: {
    fontSize: 12,
    color: Colors.text,
  },
  bold: {
    fontWeight: "700",
  },
  statsStrip: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.three,
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.two,
  },
  stripItem: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  summaryText: {
    fontSize: 13,
    fontStyle: "italic",
    color: Colors.text,
    marginBottom: Spacing.two,
  },
  photoInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: Spacing.two,
  },
  photoText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  rejectionBox: {
    backgroundColor: Colors.errorLight,
    padding: Spacing.two,
    borderRadius: BorderRadius.small,
    marginBottom: Spacing.two,
  },
  rejectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.error,
  },
  rejectionText: {
    fontSize: 12,
    color: Colors.error,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Spacing.two,
  },
  previewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  previewBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary,
  },
  decisionBtns: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  approveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.forestGreen,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
  },
  approveBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  rejectBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.errorLight,
    borderWidth: 1,
    borderColor: Colors.error,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
  },
  rejectBtnText: {
    color: Colors.error,
    fontSize: 12,
    fontWeight: "700",
  },
  deactivateBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  deactivateBtnText: {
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
