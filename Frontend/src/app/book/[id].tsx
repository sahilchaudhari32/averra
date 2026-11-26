import { useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Loading } from "@/components/Loading";
import { DemoBanner } from "@/components/DemoBadge";
import { bookingService } from "@/services/bookingService";
import { experienceService, type Experience } from "@/services/experienceService";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function BookScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const experienceId = (params.id as string) ?? "";

  const [experience, setExperience] = useState<Experience | null>(null);
  const [requestedDate, setRequestedDate] = useState("");
  const [partySize, setPartySize] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingExp, setFetchingExp] = useState(true);

  useEffect(() => {
    if (experienceId) {
      loadExperience();
    }
  }, [experienceId]);

  const loadExperience = async () => {
    try {
      setFetchingExp(true);
      const exp = await experienceService.getById(experienceId);
      setExperience(exp);
      setPartySize(exp.minGroupSize || 1);
      // default requestedDate to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setRequestedDate(tomorrow.toISOString().split("T")[0]);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load experience");
    } finally {
      setFetchingExp(false);
    }
  };

  const handleDecreaseParty = () => {
    if (!experience) return;
    if (partySize > (experience.minGroupSize || 1)) {
      setPartySize((prev) => prev - 1);
    }
  };

  const handleIncreaseParty = () => {
    if (!experience) return;
    if (partySize < (experience.maxGroupSize || 10)) {
      setPartySize((prev) => prev + 1);
    }
  };

  const handleSubmit = async () => {
    if (!requestedDate.trim()) {
      setError("Please specify your desired booking date (YYYY-MM-DD).");
      return;
    }
    setError("");
    setLoading(true);

    try {
      await bookingService.create({
        experienceId,
        requestedDate: requestedDate.trim(),
        partySize,
        message: message.trim(),
      });
      (router as any).replace("/bookings");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Booking request failed. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  if (fetchingExp) return <Loading />;
  if (!experience) return null;

  const totalPrice = partySize * experience.price;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
      <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color={Colors.primary} />
            <Text style={styles.backBtnText}>Back to experience</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Request Booking</Text>
          <Text style={styles.subtitle}>{experience.title}</Text>
        </View>

        <View style={styles.formContainer}>
          {/* Date Selection */}
          <Text style={styles.sectionHeading}>1. Preferred Date</Text>
          <Input
            label="Requested Date (YYYY-MM-DD) *"
            value={requestedDate}
            onChangeText={setRequestedDate}
            placeholder="e.g. 2026-11-15"
          />

          {/* Party Size Selector */}
          <Text style={styles.sectionHeading}>2. Number of Guests</Text>
          <View style={styles.partySelectorCard}>
            <View>
              <Text style={styles.partyTitle}>Party Size</Text>
              <Text style={styles.partySubtitle}>
                Allowed: {experience.minGroupSize} to {experience.maxGroupSize} guests
              </Text>
            </View>

            <View style={styles.stepperRow}>
              <TouchableOpacity
                style={[
                  styles.stepperBtn,
                  partySize <= (experience.minGroupSize || 1) && styles.stepperBtnDisabled,
                ]}
                onPress={handleDecreaseParty}
                disabled={partySize <= (experience.minGroupSize || 1)}
              >
                <Ionicons name="remove" size={18} color={Colors.primary} />
              </TouchableOpacity>
              <Text style={styles.partyCountText}>{partySize}</Text>
              <TouchableOpacity
                style={[
                  styles.stepperBtn,
                  partySize >= (experience.maxGroupSize || 10) && styles.stepperBtnDisabled,
                ]}
                onPress={handleIncreaseParty}
                disabled={partySize >= (experience.maxGroupSize || 10)}
              >
                <Ionicons name="add" size={18} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Note to Host */}
          <Text style={styles.sectionHeading}>3. Message to Host</Text>
          <Input
            label="Special requests, dietary preferences, or arrival details (optional)"
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={3}
            placeholder="Hello! Looking forward to exploring..."
          />

          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Price Breakdown */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Booking Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                {experience.currency} {experience.price.toLocaleString("en-IN")} × {partySize}{" "}
                {partySize === 1 ? "guest" : "guests"}
              </Text>
              <Text style={styles.summaryValue}>
                {experience.currency} {totalPrice.toLocaleString("en-IN")}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Host confirmation</Text>
              <Text style={styles.summaryNotice}>Required before payment</Text>
            </View>
            <View style={styles.totalDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total Estimate</Text>
              <Text style={styles.totalValue}>
                {experience.currency} {totalPrice.toLocaleString("en-IN")}
              </Text>
            </View>
          </View>

          <Button
            title="Submit Booking Request"
            onPress={handleSubmit}
            loading={loading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
    maxWidth: 540,
    width: "100%",
    alignSelf: "center",
  },
  header: {
    marginBottom: Spacing.four,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: Spacing.two,
  },
  backBtnText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: "600",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: Colors.primary,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  formContainer: {
    backgroundColor: Colors.surface,
    padding: Spacing.four,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.two,
    marginTop: Spacing.two,
  },
  partySelectorCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.background,
    padding: Spacing.three,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.three,
  },
  partyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
  },
  partySubtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepperBtnDisabled: {
    opacity: 0.4,
  },
  partyCountText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    minWidth: 20,
    textAlign: "center",
  },
  errorContainer: {
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.small,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  errorText: {
    fontSize: 13,
    color: Colors.error,
    textAlign: "center",
  },
  summaryCard: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.medium,
    padding: Spacing.three,
    marginVertical: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: Spacing.two,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.one,
  },
  summaryLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text,
  },
  summaryNotice: {
    fontSize: 12,
    color: Colors.sageGreen,
    fontWeight: "500",
  },
  totalDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.two,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "800",
    color: Colors.primary,
  },
  totalValue: {
    fontSize: 17,
    fontWeight: "800",
    color: Colors.primary,
  },
});
