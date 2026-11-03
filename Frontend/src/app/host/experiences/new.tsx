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
import { useRouter } from "expo-router";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { experienceService } from "@/services/experienceService";
import { Colors, Spacing } from "@/constants/theme";

const CATEGORIES = [
  "culture",
  "food",
  "adventure",
  "workshop",
  "neighbourhood",
  "wellness",
  "nightlife",
  "other",
];

export default function CreateExperienceScreen() {
  const [form, setForm] = useState({
    title: "",
    summary: "",
    description: "",
    category: "culture",
    city: "",
    neighbourhood: "",
    price: "",
    durationMinutes: "",
    minGroupSize: "1",
    maxGroupSize: "6",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await experienceService.create({
        title: form.title,
        summary: form.summary,
        description: form.description,
        category: form.category,
        city: form.city,
        neighbourhood: form.neighbourhood,
        price: Number(form.price),
        durationMinutes: Number(form.durationMinutes),
        minGroupSize: Number(form.minGroupSize),
        maxGroupSize: Number(form.maxGroupSize),
      });
      (router as any).replace("/host/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to create experience");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Experience</Text>
          <Text style={styles.subtitle}>
            Share your local knowledge with travellers
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Input
            label="Title"
            value={form.title}
            onChangeText={(v) =>
              setForm({ ...form, title: v })
            }
          />
          <Input
            label="Summary (short description)"
            value={form.summary}
            onChangeText={(v) =>
              setForm({ ...form, summary: v })
            }
          />
          <Input
            label="Description"
            value={form.description}
            onChangeText={(v) =>
              setForm({ ...form, description: v })
            }
            multiline
            numberOfLines={4}
          />
          <Input
            label="City"
            value={form.city}
            onChangeText={(v) => setForm({ ...form, city: v })}
          />
          <Input
            label="Neighbourhood (optional)"
            value={form.neighbourhood}
            onChangeText={(v) =>
              setForm({ ...form, neighbourhood: v })
            }
          />

          <View style={styles.categorySelector}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.categoryList}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    form.category === cat && styles.categoryChipSelected,
                  ]}
                  onPress={() => setForm({ ...form, category: cat })}
                >
                  <Text style={[styles.categoryText, form.category === cat && styles.categoryTextSelected]}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.twoColumn}>
            <Input
              label="Price"
              value={form.price}
              onChangeText={(v) => setForm({ ...form, price: v })}
              keyboardType="numeric"
              containerStyle={styles.halfWidth}
            />
            <Input
              label="Duration (min)"
              value={form.durationMinutes}
              onChangeText={(v) =>
                setForm({ ...form, durationMinutes: v })
              }
              keyboardType="numeric"
              containerStyle={styles.halfWidth}
            />
          </View>

          <View style={styles.twoColumn}>
            <Input
              label="Min group size"
              value={form.minGroupSize}
              onChangeText={(v) =>
                setForm({ ...form, minGroupSize: v })
              }
              keyboardType="numeric"
              containerStyle={styles.halfWidth}
            />
            <Input
              label="Max group size"
              value={form.maxGroupSize}
              onChangeText={(v) =>
                setForm({ ...form, maxGroupSize: v })
              }
              keyboardType="numeric"
              containerStyle={styles.halfWidth}
            />
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Button
            title="Submit for review"
            onPress={handleSubmit}
            loading={loading}
          />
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
    fontSize: 13,
    fontWeight: 600,
    color: Colors.textSecondary,
    marginBottom: Spacing.two,
  },
  categorySelector: {
    marginBottom: Spacing.four,
  },
  categoryList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  categoryChip: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Spacing.five,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  categoryChipSelected: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  categoryText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  categoryTextSelected: {
    color: Colors.primary,
    fontWeight: 700,
  },
  twoColumn: {
    flexDirection: "row",
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  halfWidth: {
    flex: 1,
  },
  errorContainer: {
    marginBottom: Spacing.three,
  },
  errorText: {
    fontSize: 13,
    color: Colors.error,
    textAlign: "center",
  },
});
