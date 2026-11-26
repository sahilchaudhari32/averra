import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  Platform,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
} from "react-native";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useAuth } from "@/context/AuthContext";
import { locationService } from "@/services/locationService";
import { Colors, Spacing, BorderRadius, Shadow } from "@/constants/theme";

const CATEGORIES = [
  { id: "nature", label: "Nature" },
  { id: "waterfalls", label: "Waterfalls" },
  { id: "mountains", label: "Mountains" },
  { id: "beaches", label: "Beaches" },
  { id: "lakes", label: "Lakes" },
  { id: "adventure", label: "Adventure" },
  { id: "historical", label: "Historical" },
  { id: "cultural", label: "Cultural" },
  { id: "architecture", label: "Architecture" },
  { id: "food", label: "Food" },
  { id: "photography", label: "Photography" },
  { id: "wildlife", label: "Wildlife" },
  { id: "spiritual", label: "Spiritual" },
  { id: "local_experiences", label: "Local Experiences" },
];

const PRIVACY_OPTIONS = [
  { value: "public_exact", label: "Public Exact Coordinates", description: "Anyone can see the exact location" },
  { value: "public_approximate", label: "Approximate Coordinates", description: "General area shown on map" },
  { value: "restricted", label: "Restricted", description: "Coordinates hidden from public" },
  { value: "private", label: "Private", description: "Only visible to moderation staff" },
];

export default function CreateHiddenGemScreen() {
  const router = useRouter();
  const { user } = useAuth();

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationName, setLocationName] = useState("");
  const [country, setCountry] = useState("");
  const [stateRegion, setStateRegion] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [locationPrivacy, setLocationPrivacy] = useState("public_exact");

  // Optional fields
  const [bestTimeToVisit, setBestTimeToVisit] = useState("");
  const [estimatedDuration, setEstimatedDuration] = useState("");
  const [travelDifficulty, setTravelDifficulty] = useState("");
  const [entryFee, setEntryFee] = useState("");
  const [safetyInformation, setSafetyInformation] = useState("");

  // Media state
  const [images, setImages] = useState<Array<{ uri: string; type: string | null }>>([]);
  const [uploading, setUploading] = useState(false);

  // Location state
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [usingCurrentLocation, setUsingCurrentLocation] = useState(false);

  // Form state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission is required to submit a hidden gem.");
      }
    } catch {
      // Ignore
    }
  };

  const getCurrentLocation = async () => {
    setLocationLoading(true);
    try {
      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLatitude(location.coords.latitude);
      setLongitude(location.coords.longitude);
      setUsingCurrentLocation(true);
    } catch (err) {
      Alert.alert("Error", "Unable to get current location. Please select manually on map.");
    } finally {
      setLocationLoading(false);
    }
  };

  const pickImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        selectionLimit: 10,
        quality: 0.8,
      });

      if (!result.canceled && result.assets) {
        const newImages = result.assets.map((asset) => ({
          uri: asset.uri,
          type: asset.type || null,
        }));
        setImages((prev) => [...prev, ...newImages]);
      }
    } catch (err) {
      Alert.alert("Error", "Failed to pick images");
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !locationName.trim() || !country.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (latitude === null || longitude === null) {
      setError("Please provide location coordinates.");
      return;
    }

    if (images.length === 0) {
      setError("At least one photo is required.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      // Upload images first (in real app, this would be multipart upload)
      const uploadedImages = images.map((img, index) => ({
        url: img.uri,
        publicId: `averra_${Date.now()}_${index}`,
        caption: "",
      }));

      await locationService.createLocation({
        name: locationName.trim(),
        country: country.trim(),
        stateRegion: stateRegion.trim() || undefined,
        city: city.trim() || undefined,
        latitude,
        longitude,
        category,
        description: description.trim(),
        images: uploadedImages,
        bestTimeToVisit: bestTimeToVisit.trim() || undefined,
        estimatedDuration: estimatedDuration.trim() || undefined,
        travelDifficulty: travelDifficulty.trim() || undefined,
        entryFee: entryFee.trim() || undefined,
        safetyInformation: safetyInformation.trim() || undefined,
        locationPrivacy,
      });

      Alert.alert("Success", "Your hidden gem has been submitted for review.");
      router.replace("/discover");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to submit hidden gem. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back-outline" size={24} color={Colors.primary} />
          </TouchableOpacity>
          <Text style={styles.screenTitle}>Create Hidden Gem</Text>
        </View>

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Basic Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>

          <Input
            label="Title *"
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Secret Waterfall in the Hills"
          />

          <Input
            label="Location Name *"
            value={locationName}
            onChangeText={setLocationName}
            placeholder="e.g. Hidden Cascade Falls"
          />

          <Input
            label="Country *"
            value={country}
            onChangeText={setCountry}
            placeholder="e.g. India"
          />

          <Input
            label="State / Region"
            value={stateRegion}
            onChangeText={setStateRegion}
            placeholder="e.g. Rajasthan"
          />

          <Input
            label="City or Nearest Town"
            value={city}
            onChangeText={setCity}
            placeholder="e.g. Udaipur"
          />

          <Text style={styles.fieldLabel}>Category</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryChip,
                  category === cat.id && styles.categoryChipActive,
                ]}
                onPress={() => setCategory(cat.id)}
              >
                <Text style={[
                  styles.categoryChipText,
                  category === cat.id && styles.categoryChipTextActive,
                ]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Description Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description *</Text>
          <TextInput
            style={styles.descriptionInput}
            value={description}
            onChangeText={setDescription}
            placeholder="Tell us about this hidden gem. What makes it special?"
            multiline
            numberOfLines={5}
          />
        </View>

        {/* Photos Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Photos *</Text>
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={pickImages}
            >
              <Ionicons name="image-outline" size={20} color={Colors.primary} />
              <Text style={styles.uploadButtonText}>Add Photos</Text>
            </TouchableOpacity>
          </View>

          {images.length > 0 ? (
            <View style={styles.imagesGrid}>
              {images.map((img, index) => (
                <View key={index} style={styles.imageItem}>
                  <Image
                    source={{ uri: img.uri }}
                    style={styles.imagePreview}
                  />
                  <TouchableOpacity
                    style={styles.removeImageBtn}
                    onPress={() => removeImage(index)}
                  >
                    <Ionicons name="trash-outline" size={16} color={Colors.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyImages}>
              <Ionicons name="camera-outline" size={48} color={Colors.textSecondary} />
              <Text style={styles.emptyImagesText}>No photos added yet</Text>
            </View>
          )}
        </View>

        {/* Location Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location Coordinates</Text>

          <View style={styles.locationRow}>
            <TouchableOpacity
              style={[
                styles.locationButton,
                usingCurrentLocation && styles.locationButtonActive,
              ]}
              onPress={getCurrentLocation}
            >
              {locationLoading ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : (
                <Ionicons name="navigate-outline" size={20} color={Colors.primary} />
              )}
              <Text style={styles.locationButtonText}>
                {usingCurrentLocation ? "Current Location" : "Use GPS Location"}
              </Text>
            </TouchableOpacity>

            <View style={styles.coordsDisplay}>
              {latitude !== null && longitude !== null ? (
                <Text style={styles.coordsText}>
                  {latitude.toFixed(6)}, {longitude.toFixed(6)}
                </Text>
              ) : (
                <Text style={styles.coordsTextEmpty}>No coordinates set</Text>
              )}
            </View>
          </View>

          <Text style={styles.fieldLabel}>Location Privacy</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.privacyScroll}
          >
            {PRIVACY_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.privacyChip,
                  locationPrivacy === opt.value && styles.privacyChipActive,
                ]}
                onPress={() => setLocationPrivacy(opt.value)}
              >
                <Text style={[
                  styles.privacyChipText,
                  locationPrivacy === opt.value && styles.privacyChipTextActive,
                ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={styles.privacyHint}>
            {PRIVACY_OPTIONS.find((o) => o.value === locationPrivacy)?.description}
          </Text>
        </View>

        {/* Optional Details Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Optional Details</Text>

          <Input
            label="Best Time to Visit"
            value={bestTimeToVisit}
            onChangeText={setBestTimeToVisit}
            placeholder="e.g. October to March"
          />

          <Input
            label="Estimated Duration"
            value={estimatedDuration}
            onChangeText={setEstimatedDuration}
            placeholder="e.g. 2-3 hours"
          />

          <Input
            label="Travel Difficulty"
            value={travelDifficulty}
            onChangeText={setTravelDifficulty}
            placeholder="e.g. Easy, Moderate, Difficult"
          />

          <Input
            label="Entry Fee"
            value={entryFee}
            onChangeText={setEntryFee}
            placeholder="e.g. Free or ₹100"
          />

          <Input
            label="Safety Information"
            value={safetyInformation}
            onChangeText={setSafetyInformation}
            placeholder="Any safety warnings or tips"
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Submit Button */}
        <View style={styles.submitContainer}>
          <Button
            title="Submit for Review"
            onPress={handleSubmit}
            loading={submitting}
          />
          <Text style={styles.submitHint}>
            Your submission will be reviewed by AVERRA moderators before publication.
          </Text>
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
    paddingBottom: Spacing.six,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: Spacing.four,
    marginBottom: Spacing.four,
  },
  backButton: {
    padding: Spacing.one,
    marginRight: Spacing.two,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  section: {
    marginBottom: Spacing.five,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.three,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Spacing.three,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: Spacing.one,
  },
  categoryScroll: {
    gap: Spacing.two,
    paddingBottom: 4,
  },
  categoryChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.round,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  categoryChipTextActive: {
    color: Colors.textOnPrimary,
  },
  descriptionInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    padding: Spacing.three,
    textAlignVertical: "top",
    color: Colors.textPrimary,
    minHeight: 120,
  },
  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    gap: Spacing.two,
    alignSelf: "flex-start",
  },
  uploadButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.primary,
  },
  imagesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  imageItem: {
    width: 110,
    height: 110,
    position: "relative",
    borderRadius: BorderRadius.medium,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  imagePreview: {
    width: "100%",
    height: "100%",
  },
  removeImageBtn: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 12,
    padding: 4,
  },
  emptyImages: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.six,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    borderStyle: "dashed",
  },
  emptyImagesText: {
    marginTop: Spacing.two,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    marginBottom: Spacing.three,
  },
  locationButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    gap: Spacing.two,
    flex: 1,
  },
  locationButtonActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.successLight,
  },
  locationButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  coordsDisplay: {
    flex: 1,
    alignItems: "flex-end",
    gap: Spacing.one,
  },
  coordsText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textPrimary,
    fontFamily: "monospace",
  },
  coordsTextEmpty: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: "italic",
  },
  privacyScroll: {
    gap: Spacing.two,
    paddingBottom: 4,
  },
  privacyChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.round,
  },
  privacyChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  privacyChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  privacyChipTextActive: {
    color: Colors.textOnPrimary,
  },
  privacyHint: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: Spacing.one,
    fontStyle: "italic",
  },
  submitContainer: {
    marginTop: Spacing.four,
  },
  submitHint: {
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: Spacing.two,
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
});
