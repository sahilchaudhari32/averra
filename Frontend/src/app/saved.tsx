import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Switch,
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
  Skeleton,
  Toast,
} from "@/components/ui";
import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";
import { collectionService, type Collection } from "@/services/collectionService";

export default function SavedScreen() {
  const router = useRouter();

  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [createVisible, setCreateVisible] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [nameError, setNameError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [menuTarget, setMenuTarget] = useState<Collection | null>(null);
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: "success" | "error" | "info" }>({
    visible: false,
    message: "",
    type: "info",
  });

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ visible: true, message, type });
  }, []);

  const loadCollections = useCallback(async () => {
    try {
      setError("");
      const res = await collectionService.getCollections();
      setCollections(res.collections || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load saved collections.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  const openCreateModal = () => {
    setEditingCollection(null);
    setName("");
    setDescription("");
    setIsPublic(false);
    setNameError("");
    setCreateVisible(true);
  };

  const openRenameModal = (col: Collection) => {
    setMenuTarget(null);
    setEditingCollection(col);
    setName(col.name);
    setDescription(col.description || "");
    setIsPublic(Boolean(col.isPublic));
    setNameError("");
    setCreateVisible(true);
  };

  const handleSaveCollection = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("Collection name is required.");
      return;
    }

    setSubmitting(true);
    try {
      if (editingCollection) {
        await collectionService.updateCollection(editingCollection._id, {
          name: trimmed,
          description: description.trim(),
          isPublic,
        });
        showToast("Collection updated", "success");
      } else {
        await collectionService.createCollection({
          name: trimmed,
          description: description.trim(),
          isPublic,
        });
        showToast("Collection created", "success");
      }
      setCreateVisible(false);
      await loadCollections();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not save collection.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCollection = (col: Collection) => {
    setMenuTarget(null);
    Alert.alert("Delete collection", `Remove "${col.name}"? Saved posts will remain on AVERRA.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await collectionService.deleteCollection(col._id);
            showToast("Collection deleted", "success");
            loadCollections();
          } catch {
            showToast("Failed to delete collection.", "error");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      {/* Top Bar: Logo left, + icon right only if collections exist */}
      <View style={styles.topBar}>
        <Image
          source={require("../../assets/images/averra-mascot.png")}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="AVERRA logo"
        />
        <Text style={styles.headerTitle}>Saved</Text>
        {collections.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create collection"
            onPress={openCreateModal}
            style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
          >
            <Feather name="plus" size={22} color={Colors.textPrimary} />
          </Pressable>
        ) : (
          <View style={styles.addBtnPlaceholder} />
        )}
      </View>

      {loading ? (
        <View style={styles.skeletonGrid}>
          <View style={styles.skeletonRow}>
            <Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} />
            <Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} />
          </View>
          <View style={styles.skeletonRow}>
            <Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} />
            <Skeleton height={180} style={{ flex: 1 }} borderRadius={BorderRadius.card} />
          </View>
        </View>
      ) : error ? (
        <View style={styles.centerState}>
          <ErrorState title="Could not load collections" message={error} onAction={loadCollections} />
        </View>
      ) : (
        <FlatList
          data={collections}
          numColumns={2}
          keyExtractor={(item) => item._id}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadCollections();
              }}
              tintColor={Colors.forestGreen}
              colors={[Colors.forestGreen]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="No saved collections yet"
              message="Save hidden gems, destinations, and travel notes into custom collections."
              actionLabel="Create Collection"
              onAction={openCreateModal}
            />
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open collection ${item.name}`}
              onPress={() => (router as any).push(`/collections/${item._id}`)}
              onLongPress={() => setMenuTarget(item)}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <View style={styles.coverWrap}>
                {item.coverImage ? (
                  <Image
                    source={item.coverImage}
                    style={styles.coverImage}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                ) : (
                  <View style={styles.coverPlaceholder}>
                    <Feather name="bookmark" size={28} color={Colors.warmCream} />
                  </View>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Options for ${item.name}`}
                  onPress={() => setMenuTarget(item)}
                  style={styles.cardMenuBtn}
                >
                  <Feather name="more-vertical" size={16} color={Colors.textOnDark} />
                </Pressable>
              </View>
              <View style={styles.cardBody}>
                <Text numberOfLines={1} style={styles.cardTitle}>
                  {item.name}
                </Text>
                <View style={styles.cardMetaRow}>
                  <Text style={styles.cardCount}>
                    {item.itemCount} {item.itemCount === 1 ? "place" : "places"}
                  </Text>
                  <Feather
                    name={item.isPublic ? "globe" : "lock"}
                    size={12}
                    color={Colors.textSecondary}
                  />
                </View>
              </View>
            </Pressable>
          )}
        />
      )}

      {/* Create / Rename BottomSheet */}
      <BottomSheet
        visible={createVisible}
        onClose={() => setCreateVisible(false)}
        title={editingCollection ? "Edit Collection" : "New Collection"}
      >
        <View style={styles.sheetBody}>
          <AppInput
            label="Collection name"
            placeholder="e.g. Monsoon Waterfalls"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (nameError) setNameError("");
            }}
            error={nameError}
          />
          <AppInput
            label="Description (optional)"
            placeholder="Short note about this collection"
            value={description}
            onChangeText={setDescription}
            multiline
          />
          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text style={styles.switchTitle}>Public collection</Text>
              <Text style={styles.switchSub}>Allow other travellers to view this list</Text>
            </View>
            <Switch
              value={isPublic}
              onValueChange={setIsPublic}
              trackColor={{ false: Colors.border, true: Colors.sageGreen }}
              thumbColor={isPublic ? Colors.forestGreen : Colors.surface}
            />
          </View>
          <AppButton
            label={editingCollection ? "Save changes" : "Create Collection"}
            loading={submitting}
            onPress={handleSaveCollection}
          />
        </View>
      </BottomSheet>

      {/* Collection Options BottomSheet */}
      <BottomSheet
        visible={Boolean(menuTarget)}
        onClose={() => setMenuTarget(null)}
        title={menuTarget?.name || "Collection options"}
      >
        <View style={styles.sheetBody}>
          {menuTarget ? (
            <>
              <AppButton
                label="Rename or edit"
                variant="secondary"
                onPress={() => openRenameModal(menuTarget)}
              />
              <AppButton
                label="Delete collection"
                variant="danger"
                onPress={() => handleDeleteCollection(menuTarget)}
              />
            </>
          ) : null}
        </View>
      </BottomSheet>

      <Toast
        visible={toast.visible}
        message={toast.message}
        variant={toast.type}
        onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))}
      />

      <TouristBottomNav activeTab="saved" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  logo: {
    width: 34,
    height: 34,
  },
  headerTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  addBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnPlaceholder: {
    width: 44,
    height: 44,
  },
  skeletonGrid: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  skeletonRow: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  centerState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  gridContent: {
    padding: Spacing.three,
    gap: Spacing.two,
    paddingBottom: Spacing.six,
  },
  gridRow: {
    gap: Spacing.two,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    ...Shadow.light,
  },
  coverWrap: {
    height: 132,
    position: "relative",
  },
  coverImage: {
    width: "100%",
    height: "100%",
  },
  coverPlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: Colors.deepForest,
    alignItems: "center",
    justifyContent: "center",
  },
  cardMenuBtn: {
    position: "absolute",
    top: Spacing.half,
    right: Spacing.half,
    width: 34,
    height: 34,
    borderRadius: BorderRadius.round,
    backgroundColor: "rgba(18, 53, 36, 0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardBody: {
    padding: Spacing.two,
    gap: 4,
  },
  cardTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  cardMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardCount: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  sheetBody: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.one,
  },
  switchText: {
    flex: 1,
    paddingRight: Spacing.two,
  },
  switchTitle: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  switchSub: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
