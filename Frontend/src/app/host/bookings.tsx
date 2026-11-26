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

import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Input } from "@/components/Input";
import { Loading } from "@/components/Loading";
import { InsiderBottomNav } from "@/components/InsiderBottomNav";
import { bookingService, type Booking } from "@/services/bookingService";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function HostBookingsScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"pending" | "accepted" | "all">("pending");

  // Response dialog state
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [decision, setDecision] = useState<"accepted" | "rejected">("accepted");
  const [responseMsg, setResponseMsg] = useState("");
  const [responding, setResponding] = useState(false);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const data = await bookingService.getHostBookings();
      setBookings(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const openDecisionModal = (booking: Booking, dec: "accepted" | "rejected") => {
    setSelectedBooking(booking);
    setDecision(dec);
    setResponseMsg(
      dec === "accepted"
        ? "Looking forward to welcoming you! We will meet at the designated point on time."
        : "Thank you for your interest. Unfortunately, I am unavailable on this date."
    );
  };

  const handleConfirmDecision = async () => {
    if (!selectedBooking) return;
    setResponding(true);

    try {
      await bookingService.updateStatus(selectedBooking._id, {
        status: decision,
        hostResponse: responseMsg.trim(),
      });

      setBookings((prev) =>
        prev.map((b) =>
          b._id === selectedBooking._id
            ? { ...b, status: decision, hostResponse: responseMsg.trim() }
            : b
        )
      );

      setSelectedBooking(null);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to update booking status.");
    } finally {
      setResponding(false);
    }
  };

  const filtered = bookings.filter((b) => {
    if (filter === "all") return true;
    return b.status === filter;
  });

  return (
    <SafeAreaView style={[styles.screenWrapper, { backgroundColor: Colors.surface }]} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.brandTitle}>AVERRA INSIDER</Text>
        <Text style={styles.screenTitle}>Booking Requests</Text>

        <View style={styles.filterRow}>
          {(["pending", "accepted", "all"] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.filterChip, filter === tab && styles.filterChipActive]}
              onPress={() => setFilter(tab)}
            >
              <Text style={[styles.filterChipText, filter === tab && styles.filterChipTextActive]}>
                {tab === "pending"
                  ? "Pending Review"
                  : tab === "accepted"
                  ? "Confirmed"
                  : "All"}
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
            title="No Bookings in this Category"
            subtitle="When tourists request your experiences, they will appear here for your confirmation."
          />
        ) : (
          filtered.map((booking) => {
            const exp = booking.experience;
            const tourist = booking.tourist;
            const isPending = booking.status === "pending";

            return (
              <View key={booking._id} style={styles.bookingCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.titleCol}>
                    <Text style={styles.expTitle}>{exp?.title || "Local Experience"}</Text>
                    <Text style={styles.dateText}>
                      Requested for:{" "}
                      {new Date(booking.requestedDate).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusPill,
                      booking.status === "accepted"
                        ? styles.statusPillSuccess
                        : booking.status === "rejected"
                        ? styles.statusPillError
                        : styles.statusPillWarning,
                    ]}
                  >
                    <Text style={styles.statusPillText}>
                      {booking.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Tourist & Pricing Details */}
                <View style={styles.infoGrid}>
                  <View style={styles.infoCol}>
                    <Text style={styles.infoLabel}>Guest Name</Text>
                    <Text style={styles.infoValue}>{tourist?.name || "Traveler"}</Text>
                  </View>
                  <View style={styles.infoCol}>
                    <Text style={styles.infoLabel}>Party Size</Text>
                    <Text style={styles.infoValue}>
                      {booking.partySize} {booking.partySize === 1 ? "person" : "people"}
                    </Text>
                  </View>
                  <View style={styles.infoCol}>
                    <Text style={styles.infoLabel}>Total Value</Text>
                    <Text style={styles.infoValue}>
                      INR {(booking.totalPrice || (exp?.price || 0) * booking.partySize).toLocaleString("en-IN")}
                    </Text>
                  </View>
                </View>

                {booking.message ? (
                  <View style={styles.messageBox}>
                    <Text style={styles.messageLabel}>Note from guest:</Text>
                    <Text style={styles.messageContent}>"{booking.message}"</Text>
                  </View>
                ) : null}

                {booking.hostResponse ? (
                  <View style={styles.replyBox}>
                    <Text style={styles.replyLabel}>Your response:</Text>
                    <Text style={styles.replyContent}>{booking.hostResponse}</Text>
                  </View>
                ) : null}

                {isPending && (
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={styles.acceptBtn}
                      onPress={() => openDecisionModal(booking, "accepted")}
                    >
                      <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.acceptBtnText}>Confirm Booking</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.rejectBtn}
                      onPress={() => openDecisionModal(booking, "rejected")}
                    >
                      <Text style={styles.rejectBtnText}>Decline</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Decision Modal */}
      <Modal visible={!!selectedBooking} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {decision === "accepted" ? "Confirm Booking Request" : "Decline Booking Request"}
            </Text>
            <Text style={styles.modalSubtitle}>
              {decision === "accepted"
                ? "The traveler will receive your confirmation and meeting details."
                : "Please let the traveler know why you are unable to host."}
            </Text>

            <Input
              label="Message to Guest"
              value={responseMsg}
              onChangeText={setResponseMsg}
              multiline
              numberOfLines={4}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setSelectedBooking(null)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <Button
                title={decision === "accepted" ? "Confirm & Send" : "Decline Request"}
                variant={decision === "accepted" ? "primary" : "outline"}
                onPress={handleConfirmDecision}
                loading={responding}
              />
            </View>
          </View>
        </View>
      </Modal>

      <InsiderBottomNav currentTab="bookings" />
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
  filterRow: {
    flexDirection: "row",
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  filterChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 5,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: "#FFFFFF",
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
  bookingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.light,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.three,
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
  dateText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "600",
    marginTop: 3,
  },
  statusPill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
  },
  statusPillSuccess: {
    backgroundColor: Colors.successLight,
  },
  statusPillWarning: {
    backgroundColor: Colors.warningLight,
  },
  statusPillError: {
    backgroundColor: Colors.errorLight,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  infoGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: Colors.surfaceMuted,
    padding: Spacing.two,
    borderRadius: BorderRadius.medium,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoCol: {
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: "uppercase",
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginTop: 2,
  },
  messageBox: {
    backgroundColor: Colors.surface,
    borderLeftWidth: 3,
    borderLeftColor: Colors.border,
    paddingLeft: Spacing.two,
    paddingVertical: 4,
    marginBottom: Spacing.two,
  },
  messageLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  messageContent: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontStyle: "italic",
    marginTop: 2,
  },
  replyBox: {
    backgroundColor: Colors.surfaceMuted,
    padding: Spacing.two,
    borderRadius: BorderRadius.small,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  replyLabel: {
    fontSize: 11,
    color: Colors.forestGreen,
    fontWeight: "700",
  },
  replyContent: {
    fontSize: 12,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: "row",
    gap: Spacing.two,
    marginTop: Spacing.two,
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderColor: Colors.borderLight,
  },
  acceptBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: Colors.forestGreen,
    paddingVertical: Spacing.two,
    borderRadius: BorderRadius.medium,
  },
  acceptBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
  rejectBtn: {
    paddingHorizontal: Spacing.three,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  rejectBtnText: {
    color: Colors.error,
    fontSize: 13,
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
  modalCancelBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  modalCancelText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
});
