import { useState } from "react";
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
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useAuth } from "@/context/AuthContext";
import { postService } from "@/services/postService";
import { Colors, Spacing, BorderRadius, Shadow } from "@/constants/theme";

const POST_CATEGORIES = [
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
  { id: "local_experiences", label: "Local Experiences" },
];

export default function CreatePostScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [destinationName, setDestinationName] = useState("");
  const [category, setCategory] = useState(POST_CATEGORIES[0].id);
  const [locationPrivacy, setLocationPrivacy] = useState("public_exact");

  const [images, setImages] = useState<Array<{ uri: string }>>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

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
    if (!title.trim() || !caption.trim()) {
      setError("Please enter a title and caption.");
      return;
    }

    if (images.length === 0) {
      setError("At least one photo is required.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const uploadedImages = images.map((img, index) => ({
        url: img.uri,
        publicId: `averra_post_${Date.now()}_${index}`,
        caption: "",
        order: index,
      }));

      await postService.createPost({
        title: title.trim(),
        caption: caption.trim(),
        destinationName: destinationName.trim() || undefined,
        category,
        images: uploadedImages,
        locationPrivacy,
        status: "published",
        isDraft: false,
      });

      Alert.alert("Success", "Your post has been published.");
      router.replace("/discover");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to create post. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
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
          <Text style={styles.screenTitle}>Create Post</Text>
        </View>

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Media Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Photos</Text>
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

        {/* Title Section */}
        <View style={styles.section}>
          <Input
            label="Title *"
            value={title}
            onChangeText={setTitle}
            placeholder="What did you discover?"
          />
        </View>

        {/* Caption Section */}
        <View style={styles.section}>
          <Text style={styles.fieldLabel}>Caption</Text>
          <TextInput
            style={styles.captionInput}
            value={caption}
            onChangeText={setCaption}
            placeholder="Share your travel story..."
            multiline
            numberOfLines={5}
          />
        </View>

        {/* Destination Section */}
        <View style={styles.section}>
          <Input
            label="Destination (Optional)"
            value={destinationName}
            onChangeText={setDestinationName}
            placeholder="Tag a location or hidden gem"
          />
        </View>

        {/* Category Section */}
        <View style={styles.section}>
          <Text style={styles.fieldLabel}>Category</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {POST_CATEGORIES.map((cat) => (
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

        {/* Privacy Section */}
        <View style={styles.section}>
          <Text style={styles.fieldLabel}>Location Privacy</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.privacyScroll}
          >
            {[
              { value: "public_exact", label: "Public" },
              { value: "public_approximate", label: "Approximate" },
              { value: "private", label: "Private" },
            ].map((opt) => (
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
        </View>

        {/* Submit Button */}
        <View style={styles.submitContainer}>
          <Button
            title="Publish Post"
            onPress={handleSubmit}
            loading={submitting}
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
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: Spacing.one,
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
  captionInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    padding: Spacing.three,
    textAlignVertical: "top",
    color: Colors.textPrimary,
    minHeight: 120,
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
  submitContainer: {
    marginTop: Spacing.four,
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
