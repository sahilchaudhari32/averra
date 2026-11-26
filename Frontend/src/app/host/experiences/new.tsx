import { useState } from "react";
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
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { experienceService } from "@/services/experienceService";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";

const CITIES = [
  { id: "Ahmedabad", label: "Ahmedabad, Gujarat" },
  { id: "Jaipur", label: "Jaipur, Rajasthan" },
  { id: "Udaipur", label: "Udaipur, Rajasthan" },
];

const CATEGORIES = [
  { id: "heritage_walks", label: "Heritage Walks" },
  { id: "artisan_crafts", label: "Artisan Crafts" },
  { id: "culinary_trails", label: "Culinary Trails" },
  { id: "architecture_tours", label: "Architecture Tours" },
  { id: "community_stories", label: "Community Stories" },
  { id: "nature_trails", label: "Nature Trails" },
  { id: "traditional_arts", label: "Traditional Arts" },
  { id: "rural_immersion", label: "Rural Immersion" },
];

export default function CreateExperienceScreen() {
  const router = useRouter();
  const [city, setCity] = useState("Ahmedabad");
  const [category, setCategory] = useState("heritage_walks");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [neighbourhood, setNeighbourhood] = useState("");
  const [meetingPoint, setMeetingPoint] = useState("");
  const [price, setPrice] = useState("1200");
  const [priceUnit, setPriceUnit] = useState("person");
  const [durationMinutes, setDurationMinutes] = useState("180");
  const [minGroupSize, setMinGroupSize] = useState("1");
  const [maxGroupSize, setMaxGroupSize] = useState("6");
  const [inclusionsStr, setInclusionsStr] = useState("Licensed expert guide, Tea & traditional snack, Access permits");
  const [exclusionsStr, setExclusionsStr] = useState("Personal shopping, Hotel transfers");
  const [accessibility, setAccessibility] = useState("Moderate walking through historic lanes; uneven terrain in heritage quarters");
  const [safetyInfo, setSafetyInfo] = useState("Comfortable footwear recommended; carry water bottle");
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80");
  const [photographer, setPhotographer] = useState("Unsplash Contributor");
  const [license, setLicense] = useState("Unsplash License");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !price || !durationMinutes) {
      setError("Please fill in all required fields (Title, Description, Price, Duration).");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const inclusions = inclusionsStr
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const exclusions = exclusionsStr
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const media = [
        {
          id: `media-${Date.now()}`,
          url: imageUrl.trim(),
          caption: title.trim(),
          photographer: photographer.trim() || undefined,
          license: license.trim() || undefined,
        },
      ];

      await experienceService.create({
        title: title.trim(),
        summary: summary.trim(),
        description: description.trim(),
        city,
        category,
        neighbourhood: neighbourhood.trim() || undefined,
        meetingPoint: meetingPoint.trim() || undefined,
        price: Number(price),
        currency: "INR",
        priceUnit,
        durationMinutes: Number(durationMinutes),
        minGroupSize: Number(minGroupSize),
        maxGroupSize: Number(maxGroupSize),
        inclusions,
        exclusions,
        accessibility: accessibility.trim() || undefined,
        safetyInformation: safetyInfo.trim() || undefined,
        images: [imageUrl.trim()],
        media,
      });

      (router as any).replace("/host/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to submit listing for moderation.");
    } finally {
      setLoading(false);
    }
  };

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
            <Text style={styles.backBtnText}>Dashboard</Text>
          </TouchableOpacity>
          <Text style={styles.title}>New Experience Listing</Text>
          <Text style={styles.subtitle}>
            Submit your authentic cultural journey for moderation and traveler discovery.
          </Text>
        </View>

        <View style={styles.formContainer}>
          {/* City Selection */}
          <Text style={styles.sectionHeading}>1. Destination City *</Text>
          <View style={styles.optionsGrid}>
            {CITIES.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={[styles.cityChip, city === c.id && styles.cityChipActive]}
                onPress={() => setCity(c.id)}
              >
                <Text style={[styles.cityChipText, city === c.id && styles.cityChipTextActive]}>
                  {c.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Category Selection */}
          <Text style={styles.sectionHeading}>2. Category *</Text>
          <View style={styles.optionsGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catChip, category === cat.id && styles.catChipActive]}
                onPress={() => setCategory(cat.id)}
              >
                <Text style={[styles.catChipText, category === cat.id && styles.catChipTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Core Details */}
          <Text style={styles.sectionHeading}>3. Title & Story *</Text>
          <Input
            label="Experience Title *"
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Heritage Pol Walk & Haveli Architecture"
          />

          <Input
            label="Short Summary (Story hook)"
            value={summary}
            onChangeText={setSummary}
            placeholder="A compelling sentence describing the unique insider perspective..."
          />

          <Input
            label="Full Journey Description *"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={5}
            placeholder="Describe what guests will experience, heritage context, stops, interactions..."
          />

          {/* Location Details */}
          <Text style={styles.sectionHeading}>4. Neighbourhood & Meeting Point</Text>
          <Input
            label="Neighbourhood / Quarter"
            value={neighbourhood}
            onChangeText={setNeighbourhood}
            placeholder="e.g. Old City, Amer, Jagdish Chowk"
          />

          <Input
            label="Precise Meeting Point *"
            value={meetingPoint}
            onChangeText={setMeetingPoint}
            placeholder="e.g. Steps of Swaminarayan Temple, Kalupur"
          />

          {/* Pricing & Duration */}
          <Text style={styles.sectionHeading}>5. Pricing & Capacity</Text>
          <View style={styles.twoCol}>
            <Input
              label="Price (INR) *"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              containerStyle={styles.halfCol}
            />
            <Input
              label="Price Unit"
              value={priceUnit}
              onChangeText={setPriceUnit}
              placeholder="person / group"
              containerStyle={styles.halfCol}
            />
          </View>

          <View style={styles.threeCol}>
            <Input
              label="Duration (min) *"
              value={durationMinutes}
              onChangeText={setDurationMinutes}
              keyboardType="numeric"
              containerStyle={styles.thirdCol}
            />
            <Input
              label="Min guests"
              value={minGroupSize}
              onChangeText={setMinGroupSize}
              keyboardType="numeric"
              containerStyle={styles.thirdCol}
            />
            <Input
              label="Max guests"
              value={maxGroupSize}
              onChangeText={setMaxGroupSize}
              keyboardType="numeric"
              containerStyle={styles.thirdCol}
            />
          </View>

          {/* Inclusions & Exclusions */}
          <Text style={styles.sectionHeading}>6. Inclusions & Exclusions</Text>
          <Input
            label="Inclusions (comma separated)"
            value={inclusionsStr}
            onChangeText={setInclusionsStr}
          />

          <Input
            label="Exclusions (comma separated)"
            value={exclusionsStr}
            onChangeText={setExclusionsStr}
          />

          {/* Safety & Accessibility */}
          <Text style={styles.sectionHeading}>7. Practical Information</Text>
          <Input
            label="Accessibility details"
            value={accessibility}
            onChangeText={setAccessibility}
          />

          <Input
            label="Safety instructions"
            value={safetyInfo}
            onChangeText={setSafetyInfo}
          />

          {/* Authentic Photography */}
          <Text style={styles.sectionHeading}>8. Authentic Photo & Attribution</Text>
          <Input
            label="Image URL *"
            value={imageUrl}
            onChangeText={setImageUrl}
          />
          <View style={styles.twoCol}>
            <Input
              label="Photographer Name *"
              value={photographer}
              onChangeText={setPhotographer}
              containerStyle={styles.halfCol}
            />
            <Input
              label="Image License"
              value={license}
              onChangeText={setLicense}
              containerStyle={styles.halfCol}
            />
          </View>

          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Button
            title="Submit Listing for Moderation"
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
    maxWidth: 620,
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
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  formContainer: {
    backgroundColor: Colors.surface,
    padding: Spacing.four,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
    marginTop: Spacing.three,
    marginBottom: Spacing.two,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },
  cityChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cityChipActive: {
    backgroundColor: Colors.forestGreen,
    borderColor: Colors.forestGreen,
  },
  cityChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  cityChipTextActive: {
    color: Colors.textOnPrimary,
  },
  catChip: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 5,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catChipActive: {
    backgroundColor: Colors.forestGreen,
    borderColor: Colors.forestGreen,
  },
  catChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  catChipTextActive: {
    color: Colors.textOnPrimary,
  },
  twoCol: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  halfCol: {
    flex: 1,
  },
  threeCol: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  thirdCol: {
    flex: 1,
  },
  errorContainer: {
    backgroundColor: Colors.errorLight,
    padding: Spacing.three,
    borderRadius: BorderRadius.small,
    marginVertical: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  errorText: {
    fontSize: 13,
    color: Colors.error,
    textAlign: "center",
  },
});
