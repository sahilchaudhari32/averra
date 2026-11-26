import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

import { TouristBottomNav } from "@/components/TouristBottomNav";
import { AppButton, AppChip, AppInput, HeaderBar, Toast } from "@/components/ui";
import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";
import { useSelectedCountry } from "@/hooks/useSelectedCountry";
import { locationService, type Location as AverraLocation } from "@/services/locationService";
import { postService } from "@/services/postService";

const CATEGORIES = [
  { id: "nature", label: "Nature" },
  { id: "waterfalls", label: "Waterfalls" },
  { id: "mountains", label: "Mountains" },
  { id: "beaches", label: "Beaches" },
  { id: "lakes", label: "Lakes" },
  { id: "adventure", label: "Adventure" },
  { id: "historical", label: "Historical" },
  { id: "cultural", label: "Cultural" },
  { id: "food", label: "Food" },
  { id: "photography", label: "Photography" },
  { id: "wildlife", label: "Wildlife" },
  { id: "spiritual", label: "Spiritual" },
];

const LOCATION_PRIVACY_OPTIONS = [
  { id: "public_exact", label: "Exact" },
  { id: "public_approximate", label: "Approximate" },
  { id: "private", label: "Hidden" },
];

interface PhotoItem {
  localUri: string;
  uploadedUrl?: string;
  publicId?: string;
  status: "uploading" | "done" | "error";
}

function generateIdempotencyKey(): string {
  return `post_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function CreatePostScreen() {
  const router = useRouter();
  const { country } = useSelectedCountry();

  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());
  const submittingRef = useRef<boolean>(false);

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [locationName, setLocationName] = useState("");
  const [locationResults, setLocationResults] = useState<AverraLocation[]>([]);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [showMapPicker, setShowMapPicker] = useState(false);

  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const [includedText, setIncludedText] = useState("");
  const [notIncludedText, setNotIncludedText] = useState("");
  const [safetyText, setSafetyText] = useState("");
  const [bestTime, setBestTime] = useState("");

  const [isHiddenGem, setIsHiddenGem] = useState(false);
  const [isPublicPost, setIsPublicPost] = useState(true);
  const [locationPrivacy, setLocationPrivacy] = useState("public_exact");

  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: "success" | "error" | "info" }>({
    visible: false,
    message: "",
    type: "info",
  });

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ visible: true, message, type });
  };

  const uploadSinglePhoto = async (localUri: string) => {
    try {
      const uploaded = await postService.uploadImage(localUri);
      setPhotos((prev) =>
        prev.map((p) =>
          p.localUri === localUri
            ? { ...p, uploadedUrl: uploaded.url, publicId: uploaded.publicId, status: "done" }
            : p
        )
      );
    } catch {
      setPhotos((prev) =>
        prev.map((p) => (p.localUri === localUri ? { ...p, status: "error" } : p))
      );
    }
  };

  const addAssetsAndUpload = (uris: string[]) => {
    const remainingSlots = Math.max(0, 10 - photos.length);
    const selected = uris.slice(0, remainingSlots);
    if (selected.length === 0) {
      showToast("Maximum 10 photos allowed.", "info");
      return;
    }
    const newItems: PhotoItem[] = selected.map((uri) => ({
      localUri: uri,
      status: "uploading",
    }));
    setPhotos((prev) => [...prev, ...newItems]);
    selected.forEach((uri) => {
      uploadSinglePhoto(uri);
    });
  };

  const handleTakePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (perm.status !== "granted") {
        showToast("Camera permission is required to take a photo.", "error");
        return;
      }
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.8,
      });
      if (!res.canceled && res.assets?.[0]) {
        addAssetsAndUpload([res.assets[0].uri]);
      }
    } catch {
      showToast("Could not open camera.", "error");
    }
  };

  const handleChooseFromGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (perm.status !== "granted") {
        showToast("Gallery permission is required to choose photos.", "error");
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: Math.max(1, 10 - photos.length),
        quality: 0.8,
      });
      if (!res.canceled && res.assets?.length) {
        addAssetsAndUpload(res.assets.map((a) => a.uri));
      }
    } catch {
      showToast("Could not open photo library.", "error");
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const movePhotoLeft = (index: number) => {
    if (index <= 0) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const temp = copy[index - 1];
      copy[index - 1] = copy[index];
      copy[index] = temp;
      return copy;
    });
  };

  const handleLocationSearch = async (text: string) => {
    setLocationName(text);
    if (text.trim().length < 2) {
      setLocationResults([]);
      return;
    }
    try {
      const res = await locationService.searchLocations({ query: text.trim(), limit: 5 });
      setLocationResults(res.locations || []);
    } catch {
      setLocationResults([]);
    }
  };

  const handleUseCurrentLocation = async () => {
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== "granted") {
        showToast("Location permission denied.", "error");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const next = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      setCoords(next);
      setShowMapPicker(true);
      const geo = await Location.reverseGeocodeAsync(next).catch(() => []);
      if (geo?.[0]) {
        const place = [geo[0].name, geo[0].city, geo[0].country].filter(Boolean).join(", ");
        if (place) setLocationName(place);
      }
      showToast("Current location selected", "success");
    } catch {
      showToast("Could not fetch current location.", "error");
    }
  };

  const addTag = () => {
    const cleaned = tagInput.trim().replace(/^#/, "");
    if (!cleaned || tags.length >= 10) return;
    if (!tags.includes(cleaned)) {
      setTags((prev) => [...prev, cleaned]);
    }
    setTagInput("");
  };

  const isUploadingAny = photos.some((p) => p.status === "uploading");
  const uploadedPhotos = photos.filter((p) => p.status === "done" && p.uploadedUrl);

  const isFormValid = useMemo(() => {
    return (
      title.trim().length >= 3 &&
      caption.trim().length >= 10 &&
      uploadedPhotos.length > 0 &&
      !isUploadingAny
    );
  }, [title, caption, uploadedPhotos.length, isUploadingAny]);

  const submitPost = async (asDraft: boolean) => {
    if (submittingRef.current) return;
    if (!asDraft && !isFormValid) {
      showToast("Add at least 1 photo, a title, and a description.", "error");
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const splitLines = (raw: string) =>
        raw
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

      await postService.createPost({
        title: title.trim() || "Untitled Draft",
        caption: caption.trim() || "Draft description",
        locationName: locationName.trim() || undefined,
        destinationName: locationName.trim() || country.name,
        countryName: country.name,
        countryCode: country.code,
        coordinates: coords || undefined,
        locationPrivacy: isPublicPost ? locationPrivacy : "private",
        category,
        images: uploadedPhotos.map((p, idx) => ({
          url: p.uploadedUrl!,
          thumbnailUrl: p.uploadedUrl!,
          publicId: p.publicId,
          order: idx,
        })),
        hashtags: tags,
        included: splitLines(includedText),
        notIncluded: splitLines(notIncludedText),
        safetyDetails: splitLines(safetyText),
        travelInfo: bestTime.trim() ? { bestTimeToVisit: bestTime.trim() } : undefined,
        isHiddenGem,
        status: asDraft ? "draft" : isPublicPost ? "published" : "private",
        isDraft: asDraft,
        idempotencyKey: idempotencyKeyRef.current,
      });

      showToast(asDraft ? "Draft saved" : "Post published!", "success");
      setTimeout(() => {
        (router as any).replace("/profile");
      }, 500);
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to publish post.", "error");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <HeaderBar title="Share Discovery" onBack={() => router.back()} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Photos */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Photos ({photos.length}/10)</Text>
            <View style={styles.photoActionRow}>
              <View style={{ flex: 1 }}>
                <AppButton
                  label="Take photo"
                  variant="secondary"
                  size="small"
                  onPress={handleTakePhoto}
                />
              </View>
              <View style={{ flex: 1 }}>
                <AppButton
                  label="Choose gallery"
                  variant="secondary"
                  size="small"
                  onPress={handleChooseFromGallery}
                />
              </View>
            </View>

            {photos.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbRow}>
                {photos.map((photo, idx) => (
                  <View key={`${photo.localUri}-${idx}`} style={styles.thumbWrap}>
                    <Image source={photo.localUri} style={styles.thumbImg} contentFit="cover" />
                    {photo.status === "uploading" ? (
                      <View style={styles.thumbOverlay}>
                        <ActivityIndicator color={Colors.warmCream} />
                      </View>
                    ) : null}
                    {photo.status === "error" ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Retry upload"
                        onPress={() => {
                          setPhotos((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, status: "uploading" } : p))
                          );
                          uploadSinglePhoto(photo.localUri);
                        }}
                        style={styles.thumbOverlay}
                      >
                        <Feather name="refresh-cw" size={18} color={Colors.warmCream} />
                        <Text style={styles.retryText}>Retry</Text>
                      </Pressable>
                    ) : null}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Remove photo"
                      onPress={() => removePhoto(idx)}
                      style={styles.removeBtn}
                    >
                      <Feather name="x" size={14} color={Colors.textOnDark} />
                    </Pressable>
                    {idx > 0 ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Move photo earlier"
                        onPress={() => movePhotoLeft(idx)}
                        style={styles.reorderBtn}
                      >
                        <Feather name="chevron-left" size={14} color={Colors.textOnDark} />
                      </Pressable>
                    ) : null}
                  </View>
                ))}
              </ScrollView>
            ) : null}
          </View>

          {/* Title & Description */}
          <View style={styles.card}>
            <AppInput
              label="Title *"
              placeholder="e.g. Secret Bamboo Waterfall"
              value={title}
              onChangeText={setTitle}
            />
            <View>
              <View style={styles.counterRow}>
                <Text style={styles.fieldLabel}>Description *</Text>
                <Text style={styles.counterText}>{caption.length}/500</Text>
              </View>
              <TextInput
                style={styles.textArea}
                placeholder="Describe the route, atmosphere, and what makes it special..."
                placeholderTextColor={Colors.textMuted}
                multiline
                maxLength={500}
                value={caption}
                onChangeText={setCaption}
              />
            </View>
          </View>

          {/* Location */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Location</Text>
            <AppInput
              label="Place or city"
              placeholder="Search or enter location name"
              value={locationName}
              onChangeText={handleLocationSearch}
            />
            {locationResults.length > 0 ? (
              <View style={styles.locResults}>
                {locationResults.map((loc) => (
                  <Pressable
                    key={loc._id || loc.id}
                    onPress={() => {
                      setLocationName(`${loc.name}, ${loc.countryName}`);
                      setLocationResults([]);
                      if (loc.coordinates?.coordinates?.length === 2) {
                        setCoords({
                          longitude: loc.coordinates.coordinates[0],
                          latitude: loc.coordinates.coordinates[1],
                        });
                      }
                    }}
                    style={styles.locResultRow}
                  >
                    <Feather name="map-pin" size={14} color={Colors.forestGreen} />
                    <Text style={styles.locResultText}>
                      {loc.name}, {loc.countryName}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View style={styles.photoActionRow}>
              <View style={{ flex: 1 }}>
                <AppButton
                  label="Use current location"
                  variant="secondary"
                  size="small"
                  onPress={handleUseCurrentLocation}
                />
              </View>
              <View style={{ flex: 1 }}>
                <AppButton
                  label={showMapPicker ? "Hide map" : "Pick on map"}
                  variant="secondary"
                  size="small"
                  onPress={() => {
                    if (!coords) {
                      setCoords({ latitude: 20.5937, longitude: 78.9629 });
                    }
                    setShowMapPicker((v) => !v);
                  }}
                />
              </View>
            </View>

            {showMapPicker && coords ? (
              <View style={styles.mapWrap}>
                <MapView
                  style={styles.map}
                  initialRegion={{
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                  }}
                >
                  <Marker
                    draggable
                    coordinate={coords}
                    onDragEnd={(e) => setCoords(e.nativeEvent.coordinate)}
                  />
                </MapView>
                <Text style={styles.mapHint}>Drag the pin to fine-tune coordinates.</Text>
              </View>
            ) : null}
          </View>

          {/* Category & Tags */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Category</Text>
            <View style={styles.chipGrid}>
              {CATEGORIES.map((cat) => (
                <AppChip
                  key={cat.id}
                  label={cat.label}
                  selected={category === cat.id}
                  onPress={() => setCategory(cat.id)}
                />
              ))}
            </View>

            <Text style={styles.sectionTitle}>Tags ({tags.length}/10)</Text>
            <View style={styles.tagInputRow}>
              <View style={{ flex: 1 }}>
                <AppInput
                  label="Add tag"
                  placeholder="e.g. sunrise, trek"
                  value={tagInput}
                  onChangeText={setTagInput}
                  onSubmitEditing={addTag}
                />
              </View>
              <AppButton fullWidth={false} size="medium" label="Add" onPress={addTag} />
            </View>
            {tags.length > 0 ? (
              <View style={styles.chipGrid}>
                {tags.map((t) => (
                  <AppChip
                    key={t}
                    label={`#${t} ×`}
                    selected
                    onPress={() => setTags((prev) => prev.filter((item) => item !== t))}
                  />
                ))}
              </View>
            ) : null}
          </View>

          {/* Optional Details */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Helpful Details (Optional)</Text>
            <AppInput
              label="Best time to visit"
              placeholder="e.g. October to February, early morning"
              value={bestTime}
              onChangeText={setBestTime}
            />
            <AppInput
              label="What's included (one per line)"
              placeholder="Local guide, drinking water..."
              value={includedText}
              onChangeText={setIncludedText}
              multiline
            />
            <AppInput
              label="What's not included (one per line)"
              placeholder="Transport, entry tickets..."
              value={notIncludedText}
              onChangeText={setNotIncludedText}
              multiline
            />
            <AppInput
              label="Safety info (one per line)"
              placeholder="Slippery rocks after rain..."
              value={safetyText}
              onChangeText={setSafetyText}
              multiline
            />
          </View>

          {/* Hidden Gem & Privacy */}
          <View style={styles.card}>
            <View style={styles.switchRow}>
              <View style={{ flex: 1, paddingRight: Spacing.two }}>
                <Text style={styles.switchTitle}>Hidden Gem</Text>
                <Text style={styles.switchSub}>
                  This place is not a well-known tourist spot
                </Text>
              </View>
              <Switch
                value={isHiddenGem}
                onValueChange={setIsHiddenGem}
                trackColor={{ false: Colors.border, true: Colors.sageGreen }}
                thumbColor={isHiddenGem ? Colors.forestGreen : Colors.surface}
              />
            </View>

            <View style={styles.switchRow}>
              <View style={{ flex: 1, paddingRight: Spacing.two }}>
                <Text style={styles.switchTitle}>Public Post</Text>
                <Text style={styles.switchSub}>
                  {isPublicPost ? "Visible to all explorers" : "Only visible on your profile"}
                </Text>
              </View>
              <Switch
                value={isPublicPost}
                onValueChange={setIsPublicPost}
                trackColor={{ false: Colors.border, true: Colors.sageGreen }}
                thumbColor={isPublicPost ? Colors.forestGreen : Colors.surface}
              />
            </View>

            <Text style={styles.fieldLabel}>Location privacy</Text>
            <View style={styles.chipGrid}>
              {LOCATION_PRIVACY_OPTIONS.map((opt) => (
                <AppChip
                  key={opt.id}
                  label={opt.label}
                  selected={locationPrivacy === opt.id}
                  onPress={() => setLocationPrivacy(opt.id)}
                />
              ))}
            </View>
          </View>

          {/* Submit Buttons */}
          <View style={styles.submitRow}>
            <AppButton
              label="Publish Post"
              loading={submitting}
              disabled={!isFormValid}
              onPress={() => submitPost(false)}
            />
            <AppButton
              label="Save Draft"
              variant="secondary"
              disabled={submitting || isUploadingAny}
              onPress={() => submitPost(true)}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        variant={toast.type}
        onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))}
      />

      <TouristBottomNav activeTab="create" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  card: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  fieldLabel: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  photoActionRow: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  thumbRow: {
    marginTop: Spacing.one,
  },
  thumbWrap: {
    width: 96,
    height: 96,
    borderRadius: BorderRadius.small,
    overflow: "hidden",
    marginRight: Spacing.one,
    position: "relative",
    backgroundColor: Colors.surfaceMuted,
  },
  thumbImg: {
    width: "100%",
    height: "100%",
  },
  thumbOverlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(18, 53, 36, 0.65)",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  retryText: {
    ...Typography.caption,
    color: Colors.warmCream,
  },
  removeBtn: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: BorderRadius.round,
    backgroundColor: "rgba(18, 53, 36, 0.8)",
    alignItems: "center",
    justifyContent: "center",
  },
  reorderBtn: {
    position: "absolute",
    bottom: 4,
    left: 4,
    width: 24,
    height: 24,
    borderRadius: BorderRadius.round,
    backgroundColor: "rgba(18, 53, 36, 0.8)",
    alignItems: "center",
    justifyContent: "center",
  },
  counterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  counterText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  textArea: {
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    padding: Spacing.two,
    minHeight: 96,
    textAlignVertical: "top",
    ...Typography.body,
    color: Colors.textPrimary,
  },
  locResults: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  locResultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    padding: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  locResultText: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  mapWrap: {
    borderRadius: BorderRadius.card,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  map: {
    width: "100%",
    height: 180,
  },
  mapHint: {
    ...Typography.caption,
    color: Colors.textSecondary,
    padding: Spacing.one,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.one,
  },
  tagInputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: Spacing.two,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.half,
  },
  switchTitle: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  switchSub: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  submitRow: {
    gap: Spacing.two,
  },
});
