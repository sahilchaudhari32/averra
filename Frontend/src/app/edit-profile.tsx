import Feather from "@expo/vector-icons/Feather";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton, AppInput, Avatar, HeaderBar, Toast } from "@/components/ui";
import { Colors, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { postService } from "@/services/postService";

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [username, setUsername] = useState(user?.username || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [homeCity, setHomeCity] = useState(user?.homeCity || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: "success" | "error" | "info" }>({
    visible: false,
    message: "",
    type: "info",
  });

  const handlePickAvatar = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (perm.status !== "granted") {
        setToast({ visible: true, message: "Gallery permission is needed.", type: "error" });
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (result.canceled || !result.assets?.[0]) return;

      setUploadingAvatar(true);
      const uploaded = await postService.uploadImage(result.assets[0].uri);
      setAvatarUrl(uploaded.url);
      setToast({ visible: true, message: "Photo uploaded", type: "success" });
    } catch {
      setToast({ visible: true, message: "Could not upload photo.", type: "error" });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Full name is required.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        username: username.trim() || undefined,
        bio: bio.trim(),
        homeCity: homeCity.trim(),
        phone: phone.trim(),
        avatarUrl: avatarUrl || undefined,
      });
      setToast({ visible: true, message: "Profile updated", type: "success" });
      setTimeout(() => router.back(), 600);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <HeaderBar title="Edit Profile" onBack={() => router.back()} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.avatarSection}>
            <Avatar imageUrl={avatarUrl} name={name || "Explorer"} size={92} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              onPress={handlePickAvatar}
              style={styles.changePhotoBtn}
            >
              <Feather name="camera" size={16} color={Colors.forestGreen} />
              <Text style={styles.changePhotoText}>
                {uploadingAvatar ? "Uploading..." : "Change photo"}
              </Text>
            </Pressable>
          </View>

          <AppInput
            label="Full name"
            value={name}
            onChangeText={setName}
            error={error && !name.trim() ? error : undefined}
          />
          <AppInput
            label="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          <AppInput
            label="Home city"
            value={homeCity}
            onChangeText={setHomeCity}
            placeholder="e.g. Udaipur"
          />
          <AppInput
            label="Phone"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <AppInput
            label="Bio"
            value={bio}
            onChangeText={setBio}
            multiline
            placeholder="Tell fellow travellers about your style..."
          />

          {error && name.trim() ? <Text style={styles.errorText}>{error}</Text> : null}

          <AppButton
            label="Save Changes"
            loading={saving}
            disabled={uploadingAvatar}
            onPress={handleSave}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        variant={toast.type}
        onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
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
  avatarSection: {
    alignItems: "center",
    gap: Spacing.two,
    paddingVertical: Spacing.two,
  },
  changePhotoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: Spacing.three,
  },
  changePhotoText: {
    ...Typography.label,
    color: Colors.forestGreen,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
  },
});
