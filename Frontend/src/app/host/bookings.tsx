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
import { bookingService, type Booking } from "@/services/bookingService";
import { Colors, Shadow, Spacing } from "@/constants/theme";

export default function HostBookingsScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const handleRespond = async (
    bookingId: string,
    status: "accepted" | "rejected"
  ) => {
    try {
      await bookingService.updateStatus(bookingId, {
        status,
        hostResponse: status === "accepted"
          ? "Your request has been confirmed!"
          : "Unfortunately, I cannot host you on these dates.",
      });
      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingId ? { ...b, status } : b
        )
      );
    } catch {
      // error handled by service
    }
  };

  if (loading) return <Loading />;

  if (error) return <ErrorMessage message={error} />;

  if (bookings.length === 0) {
    return (
      <EmptyState
        title="No booking requests"
        subtitle="Travellers' booking requests will appear here"
      />
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Booking Requests</Text>

      {bookings.map((booking) => (
        <View key={booking._id} style={styles.bookingCard}>
          <View style={styles.bookingHeader}>
            <Text style={styles.bookingTitle}>
              {booking.experience?.title || "Experience"}
            </Text>
            <Text style={styles.bookingDate}>
              {new Date(booking.requestedDate).toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.bookingMeta}>
            <Text style={styles.metaLabel}>Traveller</Text>
            <Text style={styles.metaValue}>
              {booking.tourist?.name || "Unknown"}
            </Text>
          </View>
          <View style={styles.bookingMeta}>
            <Text style={styles.metaLabel}>Party size</Text>
            <Text style={styles.metaValue}>{booking.partySize}</Text>
          </View>
          <View style={styles.bookingMeta}>
            <Text style={styles.metaLabel}>Message</Text>
            <Text style={styles.metaValue}>
              {booking.message || "No message"}
            </Text>
          </View>

          {booking.status === "pending" ? (
            <View style={styles.actionButtons}>
              <Button
                title="Accept"
                variant="primary"
                onPress={() => handleRespond(booking._id, "accepted")}
              />
              <Button
                title="Reject"
                variant="outline"
                onPress={() => handleRespond(booking._id, "rejected")}
              />
            </View>
          ) : (
            <Text style={styles.statusText}>
              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </Text>
          )}
        </View>
      ))}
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
  bookingCard: {
    backgroundColor: Colors.surface,
    borderRadius: Spacing.four,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    ...Shadow.medium,
  },
  bookingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.three,
  },
  bookingTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.text,
  },
  bookingDate: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  bookingMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.two,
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
  actionButtons: {
    flexDirection: "row",
    gap: Spacing.three,
    marginTop: Spacing.three,
  },
  statusText: {
    fontSize: 14,
    fontWeight: 600,
    color: Colors.textSecondary,
    marginTop: Spacing.three,
  },
});


