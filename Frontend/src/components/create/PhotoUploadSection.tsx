import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import React from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";

import { AppButton } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { createStyles as styles } from "@/styles/create.styles";

export interface PhotoItem {
  localUri: string;
  uploadedUrl?: string;
  publicId?: string;
  status: "uploading" | "done" | "error";
}

interface PhotoUploadSectionProps {
  photos: PhotoItem[];
  onTakePhoto: () => void;
  onChooseGallery: () => void;
  onRetry: (index: number, localUri: string) => void;
  onRemove: (index: number) => void;
  onMoveLeft: (index: number) => void;
}

export function PhotoUploadSection({
  photos, onTakePhoto, onChooseGallery, onRetry, onRemove, onMoveLeft,
}: PhotoUploadSectionProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Photos ({photos.length}/10)</Text>
      <View style={styles.photoActionRow}>
        <View style={{ flex: 1 }}>
          <AppButton label="Take photo" variant="secondary" size="small" onPress={onTakePhoto} />
        </View>
        <View style={{ flex: 1 }}>
          <AppButton label="Choose gallery" variant="secondary" size="small" onPress={onChooseGallery} />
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
                  onPress={() => onRetry(idx, photo.localUri)}
                  style={styles.thumbOverlay}
                >
                  <Feather name="refresh-cw" size={18} color={Colors.warmCream} />
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              ) : null}
              <Pressable accessibilityRole="button" accessibilityLabel="Remove photo" onPress={() => onRemove(idx)} style={styles.removeBtn}>
                <Feather name="x" size={14} color={Colors.textOnDark} />
              </Pressable>
              {idx > 0 ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Move photo earlier" onPress={() => onMoveLeft(idx)} style={styles.reorderBtn}>
                  <Feather name="chevron-left" size={14} color={Colors.textOnDark} />
                </Pressable>
              ) : null}
            </View>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}
