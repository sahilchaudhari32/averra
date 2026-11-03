import { useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { bookingService, type Experience } from "@/services/bookingService";
import { experienceService } from "@/services/experienceService";
import { Colors, Spacing } from "@/constants/theme";

export default function BookScreen() {
  const router = useRouter();
  const { experienceId } = router.getParams() ?? {};

  const [experience, setExperience] = useState<Experience | null>(null);
  const [requestedDate, setRequestedDate] = useState("");
  const [partySize, setPartySize] = useState("1");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [minSize, setMinSize] = useState(1);
  const [maxSize, setMaxSize] = useState(6);

  useEffect(() => {
    if (experienceId) {
      loadExperience();
    }
  }, [experienceId]);

  const loadExperience = async () => {
    try {
      const exp = await experienceService.getById(experienceId as string);
      setExperience(exp);
      setMinSize(exp.minGroupSize);
      setMaxSize(exp.maxGroupSize);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load experience");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await bookingService.create({
        experienceId: experienceId as string,
        requestedDate,
        partySize: Number(partySize),
        message,
      });
      router.replace("/bookings");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Booking request failed");
    } finally {
      setLoading(false);
    }
  };

  if (!experience) return null;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Book Experience</Text>
          <Text style={styles.subtitle}>
            {experience.title}
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Input
            label="Requested date"
            value={requestedDate}
            onChangeText={setRequestedDate}
            autoComplete="off"
          />

          <View style={styles.partySizeContainer}>
            <Text style={styles.label}>Party size</Text>
            <View style={styles.partySizeRange}>
              <Text style={styles.rangeText}>
                {minSize}–{maxSize}
              </Text>
            </View>
            <Input
              label="Number of people"
              value={partySize}
              onChangeText={setPartySize}
              keyboardType="numeric"
              containerStyle={styles.partyInput}
            />
          </View>

          <Input
            label="Message to host (optional)"
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={3}
          />

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Button
            title="Submit booking request"
            onPress={handleSubmit}
            loading={loading}
          />
        </View>

        <View style={styles.detailsBox}>
          <Text style={styles.sectionTitle}>Experience details</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Price:</Text>
            <Text style={styles.detailValue}>
              {experience.currency} {experience.price} per person
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Duration:</Text>
            <Text style={styles.detailValue}>
              {Math.round(experience.durationMinutes / 60)} hours
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Group size:</Text>
            <Text style={styles.detailValue}>
              {experience.minGroupSize}–{experience.maxGroupSize} people
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Location:</Text>
            <Text style={styles.detailValue}>
              {experience.neighbourhood}, {experience.city}
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
    minHeight: "100%",
  },
  header: {
    marginBottom: Spacing.four,
  },
  title: {
    fontSize: 24,
    fontWeight: 700,
    color: Colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.half,
  },
  formContainer: {
    width: "100%",
  },
  label: {
    fontSize: 14,
    fontWeight: 600,
    color: Colors.textSecondary,
    marginBottom: Spacing.two,
  },
  partySizeContainer: {
    marginBottom: Spacing.four,
  },
  partySizeRange: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.two,
  },
  rangeText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  partyInput: {
    width: 100,
  },
  errorContainer: {
    marginBottom: Spacing.three,
  },
  errorText: {
    fontSize: 13,
    color: Colors.error,
    textAlign: "center",
  },
  detailsBox: {
    marginTop: Spacing.six,
    backgroundColor: Colors.surface,
    borderRadius: Spacing.four,
    padding: Spacing.four,
    ...Shadow.medium,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: Colors.text,
    marginBottom: Spacing.three,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 600,
    color: Colors.text,
  },
});

import { Shadow } from "@/constants/theme";
