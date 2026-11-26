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
import { TouristBottomNav } from "@/components/TouristBottomNav";
import { bookingService, type Booking } from "@/services/bookingService";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function BookingsScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();

  const loadBookings = async () => {
    try {
      setLoading(true);
      const data = await bookingService.getMine();
      setBookings(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancelBooking = async (bookingId: string) => {
    try {
      setCancellingId(bookingId);
      await bookingService.cancel(bookingId);
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: "cancelled" } : b))
      );
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return { label: "Pending Host", bg: Colors.warningLight, color: Colors.warning };
      case "accepted":
        return { label: "Confirmed", bg: Colors.successLight, color: Colors.success };
      case "completed":
        return { label: "Completed", bg: Colors.surfaceMuted, color: Colors.forestGreen };
      case "rejected":
        return { label: "Declined", bg: Colors.errorLight, color: Colors.error };
      case "cancelled":
        return { label: "Cancelled", bg: Colors.surfaceMuted, color: Colors.textSecondary };
      default:
        return { label: status, bg: Colors.surfaceMuted, color: Colors.textSecondary };
    }
  };

  return (
    <SafeAreaView style={styles.screenWrapper} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.brandTitle}>AVERRA</Text>
        <Text style={styles.screenTitle}>My Trips & Bookings</Text>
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
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No Bookings Yet"
            subtitle="Explore authentic experiences across India and request your first journey."
            actionTitle="Discover Experiences"
            onAction={() => (router as any).push("/discover")}
          />
        ) : (
          bookings.map((booking) => {
            const badge = getStatusBadge(booking.status);
            const exp = booking.experience;
            const expTitle = exp?.title || "Local Experience";
            const expPrice = exp?.price || 0;
            const expCurrency = booking.currency || exp?.currency || "INR";
            const total = booking.totalPrice || expPrice * booking.partySize;

            return (
              <View key={booking._id} style={styles.bookingCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.titleCol}>
                    <Text style={styles.bookingTitle} numberOfLines={2}>
                      {expTitle}
                    </Text>
                    {exp?.city ? (
                      <View style={styles.locationRow}>
                        <Ionicons name="location-outline" size={12} color={Colors.textSecondary} />
                        <Text style={styles.locationText}>{exp.city}</Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.statusBadgeText, { color: badge.color }]}>
                      {badge.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailsGrid}>
                  <View style={styles.detailItem}>
                    <Ionicons name="calendar-outline" size={14} color={Colors.textSecondary} />
                    <Text style={styles.detailText}>
                      {new Date(booking.requestedDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </Text>
                  </View>

                  <View style={styles.detailItem}>
                    <Ionicons name="people-outline" size={14} color={Colors.textSecondary} />
                    <Text style={styles.detailText}>
                      {booking.partySize} {booking.partySize === 1 ? "guest" : "guests"}
                    </Text>
                  </View>

                  <View style={styles.detailItem}>
                    <Ionicons name="pricetag-outline" size={14} color={Colors.textSecondary} />
                    <Text style={styles.detailText}>
                      {expCurrency} {total.toLocaleString("en-IN")}
                    </Text>
                  </View>
                </View>

                {booking.message ? (
                  <View style={styles.messageBox}>
                    <Text style={styles.messageLabel}>Your note:</Text>
                    <Text style={styles.messageText}>{booking.message}</Text>
                  </View>
                ) : null}

                {booking.hostResponse ? (
                  <View style={styles.responseBox}>
                    <Text style={styles.responseLabel}>Host reply:</Text>
                    <Text style={styles.responseText}>{booking.hostResponse}</Text>
                  </View>
                ) : null}

                <View style={styles.cardFooter}>
                  {exp?._id ? (
                    <TouchableOpacity
                      style={styles.viewExpBtn}
                      onPress={() => (router as any).push(`/experience/${exp._id}`)}
                    >
                      <Text style={styles.viewExpBtnText}>View Experience</Text>
                    </TouchableOpacity>
                  ) : null}

                  {(booking.status === "pending" || booking.status === "accepted") && (
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={() => handleCancelBooking(booking._id)}
                      disabled={cancellingId === booking._id}
                    >
                      <Text style={styles.cancelBtnText}>
                        {cancellingId === booking._id ? "Cancelling..." : "Cancel"}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <TouristBottomNav currentTab="saved" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Colors.surface,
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
    fontSize: 14,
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
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: 90,
    maxWidth: 600,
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
  bookingTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    lineHeight: 22,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 4,
  },
  locationText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  statusBadge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.small,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.three,
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.two,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  detailText: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: "500",
  },
  messageBox: {
    backgroundColor: Colors.background,
    padding: Spacing.two,
    borderRadius: BorderRadius.small,
    marginTop: Spacing.one,
  },
  messageLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  messageText: {
    fontSize: 12,
    color: Colors.text,
    marginTop: 2,
  },
  responseBox: {
    backgroundColor: Colors.surfaceMuted,
    borderLeftWidth: 3,
    borderLeftColor: Colors.accent,
    padding: Spacing.two,
    borderRadius: BorderRadius.small,
    marginTop: Spacing.two,
  },
  responseLabel: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: "700",
  },
  responseText: {
    fontSize: 12,
    color: Colors.text,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  viewExpBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  viewExpBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary,
  },
  cancelBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.errorLight,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  cancelBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.error,
  },
});
