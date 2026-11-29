import Feather from "@expo/vector-icons/Feather";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { TouristBottomNav } from "@/components/TouristBottomNav";
import {
  AppButton,
  AppInput,
  BottomSheet,
  EmptyState,
  ErrorState,
  HeaderBar,
  Skeleton,
  Toast,
} from "@/components/ui";
import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { collectionService } from "@/services/collectionService";

type Collection = {
  _id: string;
  name: string;
  description?: string;
  itemCount: number;
  isPublic: boolean;
  coverImage?: string;
  createdAt: string;
};

export default function CollectionsScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [createVisible, setCreateVisible] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [nameError, setNameError] = useState("");
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: "success" | "error" | "info" }>({
    visible: false,
    message: "",
    type: "info",
  });

  const loadCollections = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await collectionService.getCollections();
      setCollections(result.collections || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load collections.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCollections();
  }, []);

  const handleCreate = async () => {
    if (!newName.trim()) {
      setNameError("Collection name is required.");
      return;
    }
    setNameError("");
    setCreating(true);
    try {
      await collectionService.createCollection({
        name: newName.trim(),
        description: newDescription.trim(),
        isPublic: false,
        isShareable: false,
      });
      setNewName("");
      setNewDescription("");
      setCreateVisible(false);
      await loadCollections();
      setToast({ visible: true, message: "Collection created!", type: "success" });
    } catch (err: any) {
      setToast({
        visible: true,
        message: err?.response?.data?.message || "Failed to create collection.",
        type: "error",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await collectionService.deleteCollection(id);
      setCollections((prev) => prev.filter((c) => c._id !== id));
      setToast({ visible: true, message: `"${name}" deleted.`, type: "info" });
    } catch {
      setToast({ visible: true, message: "Failed to delete collection.", type: "error" });
    }
  };

  const renderSkeleton = () => (
    <View style={styles.skeletonWrap}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={styles.skeletonRow}>
          <Skeleton height={72} borderRadius={BorderRadius.medium} />
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <HeaderBar
        title="My Collections"
        onBack={() => router.back()}
        rightAction={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New collection"
            onPress={() => setCreateVisible(true)}
            style={styles.addBtn}
          >
            <Feather name="plus" size={22} color={Colors.deepForest} />
          </Pressable>
        }
      />

      {loading ? (
        renderSkeleton()
      ) : error ? (
        <View style={styles.stateWrap}>
          <ErrorState title="Could not load collections" message={error} onAction={loadCollections} />
        </View>
      ) : (
        <FlatList
          data={collections}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          onRefresh={loadCollections}
          refreshing={loading}
          ListEmptyComponent={
            <View style={styles.stateWrap}>
              <EmptyState
                title="No collections yet"
                message="Save hidden gems and destinations into collections to organise your travels."
                actionLabel="Create Collection"
                onAction={() => setCreateVisible(true)}
                icon="bookmark"
              />
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => (router as any).push(`/collections/${item._id}`)}
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <View style={styles.iconWrap}>
                <Feather name="folder" size={26} color={Colors.forestGreen} />
              </View>

              <View style={styles.cardInfo}>
                <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.cardMeta}>
                  {item.itemCount} saved item{item.itemCount !== 1 ? "s" : ""}
                  {item.isPublic ? "  ·  Public" : ""}
                </Text>
                {item.description ? (
                  <Text style={styles.cardDesc} numberOfLines={1}>{item.description}</Text>
                ) : null}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Delete ${item.name}`}
                onPress={(e) => {
                  e.stopPropagation();
                  handleDelete(item._id, item.name);
                }}
                style={styles.deleteBtn}
              >
                <Feather name="trash-2" size={18} color={Colors.error} />
              </Pressable>

              <Feather name="chevron-right" size={18} color={Colors.textMuted} />
            </Pressable>
          )}
        />
      )}

      {/* Create Collection Sheet */}
      <BottomSheet
        visible={createVisible}
        onClose={() => { setCreateVisible(false); setNewName(""); setNewDescription(""); setNameError(""); }}
        title="New Collection"
      >
        <View style={styles.sheetBody}>
          <AppInput
            label="Name"
            placeholder="e.g. Monsoon Waterfalls"
            value={newName}
            onChangeText={(v) => { setNewName(v); setNameError(""); }}
            error={nameError}
            required
          />
          <AppInput
            label="Description (optional)"
            placeholder="What's this collection about?"
            value={newDescription}
            onChangeText={setNewDescription}
            multiline
            numberOfLines={3}
          />
          <AppButton
            label="Create Collection"
            onPress={handleCreate}
            loading={creating}
            style={styles.createBtn}
          />
        </View>
      </BottomSheet>

      <Toast
        visible={toast.visible}
        message={toast.message}
        variant={toast.type}
        onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))}
      />

      <TouristBottomNav currentTab="saved" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  skeletonWrap: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  skeletonRow: {
    marginBottom: Spacing.two,
  },
  stateWrap: {
    flex: 1,
    justifyContent: "center",
  },
  list: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.eight,
    gap: Spacing.two,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: Spacing.three,
    gap: Spacing.three,
    ...Shadow.light,
  },
  cardPressed: {
    opacity: 0.9,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.secondaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: {
    flex: 1,
    gap: 2,
  },
  cardName: {
    ...Typography.h3,
    color: Colors.deepForest,
  },
  cardMeta: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  cardDesc: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontStyle: "italic",
  },
  deleteBtn: {
    padding: Spacing.one,
  },
  sheetBody: {
    gap: Spacing.three,
    paddingBottom: Spacing.two,
  },
  createBtn: {
    marginTop: Spacing.two,
  },
});
