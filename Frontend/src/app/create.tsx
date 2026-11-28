import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CreatePostExtras, POST_CATEGORIES } from "@/components/create/CreatePostExtras";
import { LocationPickerSection } from "@/components/create/LocationPickerSection";
import { PhotoUploadSection, type PhotoItem } from "@/components/create/PhotoUploadSection";
import { TouristBottomNav } from "@/components/TouristBottomNav";
import { AppButton, AppInput, HeaderBar, Toast } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useSelectedCountry } from "@/hooks/useSelectedCountry";
import { locationService, type Location as AverraLocation } from "@/services/locationService";
import { postService } from "@/services/postService";
import { createStyles as styles } from "@/styles/create.styles";

const generateIdempotencyKey = () => `post_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
const splitLines = (raw: string) => raw.split("\n").map((s) => s.trim()).filter(Boolean);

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
  const [category, setCategory] = useState(POST_CATEGORIES[0].id);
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
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: "success" | "error" | "info" }>({ visible: false, message: "", type: "info" });

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => setToast({ visible: true, message, type });

  const uploadSinglePhoto = async (localUri: string) => {
    try {
      const uploaded = await postService.uploadImage(localUri);
      setPhotos((prev) => prev.map((p) => (p.localUri === localUri ? { ...p, uploadedUrl: uploaded.url, publicId: uploaded.publicId, status: "done" } : p)));
    } catch {
      setPhotos((prev) => prev.map((p) => (p.localUri === localUri ? { ...p, status: "error" } : p)));
    }
  };

  const addAssetsAndUpload = (uris: string[]) => {
    const selected = uris.slice(0, Math.max(0, 10 - photos.length));
    if (selected.length === 0) { showToast("Maximum 10 photos allowed.", "info"); return; }
    setPhotos((prev) => [...prev, ...selected.map((uri) => ({ localUri: uri, status: "uploading" as const }))]);
    selected.forEach(uploadSinglePhoto);
  };

  const handleTakePhoto = async () => {
    try {
      if ((await ImagePicker.requestCameraPermissionsAsync()).status !== "granted") { showToast("Camera permission is required to take a photo.", "error"); return; }
      const res = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.8 });
      if (!res.canceled && res.assets?.[0]) addAssetsAndUpload([res.assets[0].uri]);
    } catch { showToast("Could not open camera.", "error"); }
  };

  const handleChooseFromGallery = async () => {
    try {
      if ((await ImagePicker.requestMediaLibraryPermissionsAsync()).status !== "granted") { showToast("Gallery permission is required to choose photos.", "error"); return; }
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsMultipleSelection: true, selectionLimit: Math.max(1, 10 - photos.length), quality: 0.8 });
      if (!res.canceled && res.assets?.length) addAssetsAndUpload(res.assets.map((a) => a.uri));
    } catch { showToast("Could not open photo library.", "error"); }
  };

  const movePhotoLeft = (index: number) => {
    if (index <= 0) return;
    setPhotos((prev) => { const c = [...prev]; [c[index - 1], c[index]] = [c[index], c[index - 1]]; return c; });
  };

  const handleLocationSearch = async (text: string) => {
    setLocationName(text);
    if (text.trim().length < 2) { setLocationResults([]); return; }
    try { setLocationResults((await locationService.searchLocations({ query: text.trim(), limit: 5 })).locations || []); } catch { setLocationResults([]); }
  };

  const handleUseCurrentLocation = async () => {
    try {
      if ((await Location.requestForegroundPermissionsAsync()).status !== "granted") { showToast("Location permission denied.", "error"); return; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const next = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      setCoords(next); setShowMapPicker(true);
      const geo = await Location.reverseGeocodeAsync(next).catch(() => []);
      if (geo?.[0]) { const place = [geo[0].name, geo[0].city, geo[0].country].filter(Boolean).join(", "); if (place) setLocationName(place); }
      showToast("Current location selected", "success");
    } catch { showToast("Could not fetch current location.", "error"); }
  };

  const isUploadingAny = photos.some((p) => p.status === "uploading");
  const uploadedPhotos = photos.filter((p) => p.status === "done" && p.uploadedUrl);
  const isFormValid = useMemo(() => title.trim().length >= 3 && caption.trim().length >= 10 && uploadedPhotos.length > 0 && !isUploadingAny, [title, caption, uploadedPhotos.length, isUploadingAny]);

  const submitPost = async (asDraft: boolean) => {
    if (submittingRef.current) return;
    if (!asDraft && !isFormValid) { showToast("Add at least 1 photo, a title, and a description.", "error"); return; }
    submittingRef.current = true; setSubmitting(true);
    try {
      await postService.createPost({
        title: title.trim() || "Untitled Draft", caption: caption.trim() || "Draft description",
        locationName: locationName.trim() || undefined, destinationName: locationName.trim() || country.name,
        countryName: country.name, countryCode: country.code, coordinates: coords || undefined,
        locationPrivacy: isPublicPost ? locationPrivacy : "private", category,
        images: uploadedPhotos.map((p, idx) => ({ url: p.uploadedUrl!, thumbnailUrl: p.uploadedUrl!, publicId: p.publicId, order: idx })),
        hashtags: tags, included: splitLines(includedText), notIncluded: splitLines(notIncludedText), safetyDetails: splitLines(safetyText),
        travelInfo: bestTime.trim() ? { bestTimeToVisit: bestTime.trim() } : undefined,
        isHiddenGem, status: asDraft ? "draft" : isPublicPost ? "published" : "private", isDraft: asDraft, idempotencyKey: idempotencyKeyRef.current,
      });
      showToast(asDraft ? "Draft saved" : "Post published!", "success");
      setTimeout(() => (router as any).replace("/profile"), 500);
    } catch (err: any) { showToast(err?.response?.data?.message || "Failed to publish post.", "error"); }
    finally { submittingRef.current = false; setSubmitting(false); }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <HeaderBar title="Share Discovery" onBack={() => router.back()} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <PhotoUploadSection
            photos={photos} onTakePhoto={handleTakePhoto} onChooseGallery={handleChooseFromGallery}
            onRetry={(idx, uri) => { setPhotos((p) => p.map((x, i) => (i === idx ? { ...x, status: "uploading" } : x))); uploadSinglePhoto(uri); }}
            onRemove={(idx) => setPhotos((p) => p.filter((_, i) => i !== idx))} onMoveLeft={movePhotoLeft}
          />
          <View style={styles.card}>
            <AppInput label="Title *" placeholder="e.g. Secret Bamboo Waterfall" value={title} onChangeText={setTitle} />
            <View>
              <View style={styles.counterRow}><Text style={styles.fieldLabel}>Description *</Text><Text style={styles.counterText}>{caption.length}/500</Text></View>
              <TextInput style={styles.textArea} placeholder="Describe the route, atmosphere, and what makes it special..." placeholderTextColor={Colors.textMuted} multiline maxLength={500} value={caption} onChangeText={setCaption} />
            </View>
          </View>
          <LocationPickerSection
            locationName={locationName} locationResults={locationResults} coords={coords} showMapPicker={showMapPicker}
            onChangeLocation={handleLocationSearch} onUseCurrentLocation={handleUseCurrentLocation} onChangeCoords={setCoords}
            onSelectLocationResult={(loc) => { setLocationName(`${loc.name}, ${loc.countryName}`); setLocationResults([]); if (loc.coordinates?.coordinates?.length === 2) setCoords({ longitude: loc.coordinates.coordinates[0], latitude: loc.coordinates.coordinates[1] }); }}
            onToggleMap={() => { if (!coords) setCoords({ latitude: 20.5937, longitude: 78.9629 }); setShowMapPicker((v) => !v); }}
          />
          <CreatePostExtras
            category={category} onSelectCategory={setCategory} tagInput={tagInput} onChangeTagInput={setTagInput} tags={tags}
            onAddTag={() => { const c = tagInput.trim().replace(/^#/, ""); if (c && tags.length < 10 && !tags.includes(c)) setTags((p) => [...p, c]); setTagInput(""); }}
            onRemoveTag={(t) => setTags((p) => p.filter((x) => x !== t))} bestTime={bestTime} onChangeBestTime={setBestTime}
            includedText={includedText} onChangeIncludedText={setIncludedText} notIncludedText={notIncludedText} onChangeNotIncludedText={setNotIncludedText}
            safetyText={safetyText} onChangeSafetyText={setSafetyText} isHiddenGem={isHiddenGem} onChangeHiddenGem={setIsHiddenGem}
            isPublicPost={isPublicPost} onChangePublicPost={setIsPublicPost} locationPrivacy={locationPrivacy} onChangeLocationPrivacy={setLocationPrivacy}
          />
          <View style={styles.submitRow}>
            <AppButton label="Publish Post" loading={submitting} disabled={!isFormValid} onPress={() => submitPost(false)} />
            <AppButton label="Save Draft" variant="secondary" disabled={submitting || isUploadingAny} onPress={() => submitPost(true)} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Toast visible={toast.visible} message={toast.message} variant={toast.type} onDismiss={() => setToast((p) => ({ ...p, visible: false }))} />
      <TouristBottomNav activeTab="create" />
    </SafeAreaView>
  );
}
