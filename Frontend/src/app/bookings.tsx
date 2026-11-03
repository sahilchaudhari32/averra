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

export default function BookingsScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const statusColor = (status: string) => {
    switch (status) {
      case "pending": return Colors.warning;
      case "accepted": return Colors.success;
      case "rejected": return Colors.error;
      case "cancelled": return Colors.textMuted;
      default: return Colors.textSecondary;
    }
  };

  if (loading) return <Loading />;

  if (error) return <ErrorMessage message={error} />;

  if (bookings.length === 0) {
    return (
      <EmptyState
        title="No booking requests"
        subtitle="Your booking requests will appear here"
      />
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>My Booking Requests</Text>

      {bookings.map((booking) => (
        <View key={booking._id} style={styles.bookingCard}>
          <View style={styles.bookingHeader}>
            <Text style={styles.bookingTitle}>
              {booking.experience?.title || "Experience"}
            </Text>
            <Text style={[styles.statusChip, { color: statusColor(booking.status) }]}>
              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </Text>
          </View>
          <View style={styles.bookingMeta}>
            <Text style={styles.metaLabel}>Date</Text>
            <Text style={styles.metaValue}>
              {new Date(booking.requestedDate).toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.bookingMeta}>
            <Text style={styles.metaLabel}>Party size</Text>
            <Text style={styles.metaValue}>{booking.partySize}</Text>
          </View>
          <View style={styles.bookingMeta}>
            <Text style={styles.metaLabel}>Price</Text>
            <Text style={styles.metaValue}>
              {booking.experience?.currency} {booking.experience?.price}
            </Text>
          </View>
          {booking.hostResponse && (
            <View style={styles.hostResponse}>
              <Text style={styles.responseLabel}>Host response:</Text>
              <Text style={styles.responseText}>{booking.hostResponse}</Text>
            </View>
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
    alignItems: "flex-start",
    marginBottom: Spacing.three,
  },
  bookingTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.text,
  },
  statusChip: {
    fontSize: 12,
    fontWeight: 700,
    textTransform: "uppercase",
  },
  bookingMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  metaLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: 600,
    color: Colors.text,
  },
  hostResponse: {
    marginTop: Spacing.three,
    paddingTop: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  responseLabel: {
    fontSize: 12,
    fontWeight: 600,
    color: Colors.textSecondary,
    marginBottom: Spacing.half,
  },
  responseText: {
    fontSize: 14,
    color: Colors.text,
  },
});


