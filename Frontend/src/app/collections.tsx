import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  FlatList,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useAuth } from "@/context/AuthContext";
import { collectionService } from "@/services/collectionService";
import { Colors, Spacing, BorderRadius, Shadow } from "@/constants/theme";

export default function CollectionsScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [collections, setCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    setLoading(true);
    try {
      const result = await collectionService.getCollections();
      setCollections(result.collections);
    } catch (err) {
      console.error("Failed to load collections:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCollection = async () => {
    if (!newCollectionName.trim()) {
      Alert.alert("Error", "Please enter a collection name.");
      return;
    }
    setCreating(true);
    try {
      await collectionService.createCollection({
        name: newCollectionName.trim(),
        isPublic: false,
        isShareable: false,
      });
      setNewCollectionName("");
      await loadCollections();
    } catch (err) {
      Alert.alert("Error", "Failed to create collection.");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteCollection = async (id: string) => {
    try {
      await collectionService.deleteCollection(id);
      await loadCollections();
    } catch (err) {
      Alert.alert("Error", "Failed to delete collection.");
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back-outline" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.screenTitle}>My Collections</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setCreating(!creating)}
        >
          <Ionicons name={creating ? "remove-circle-outline" : "add-circle-outline"} size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {creating && (
        <View style={styles.createCard}>
          <Input
            label="Collection Name"
            value={newCollectionName}
            onChangeText={setNewCollectionName}
            placeholder="e.g. Places to Visit"
          />
          <View style={styles.createActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setCreating(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Button
              title="Create"
              onPress={handleCreateCollection}
              loading={creating}
            />
          </View>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.contentContainer}>
        {collections.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-open-outline" size={64} color={Colors.textSecondary} />
            <Text style={styles.emptyTitle}>No collections yet</Text>
            <Text style={styles.emptySub}>
              Create collections to save your favorite destinations, hidden gems, and posts.
            </Text>
          </View>
        ) : (
          collections.map((collection) => (
            <TouchableOpacity
              key={collection._id}
              style={styles.collectionItem}
              onPress={() => (router as any).push(`/collections/${collection._id}`)}
            >
              <View style={styles.collectionInfo}>
                <View style={styles.collectionAvatar}>
                  <Ionicons name="folder-outline" size={28} color={Colors.primary} />
                </View>
                <View>
                  <Text style={styles.collectionName}>{collection.name}</Text>
                  <Text style={styles.collectionCount}>
                    {collection.itemCount} saved items
                  </Text>
                  {collection.isPublic ? (
                    <Text style={styles.collectionPublic}>Public</Text>
                  ) : null}
                </View>
              </View>
              <View style={styles.collectionActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    // Edit collection
                  }}
                >
                  <Ionicons name="create-outline" size={18} color={Colors.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleDeleteCollection(collection._id);
                  }}
                >
                  <Ionicons name="trash-outline" size={18} color={Colors.error} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/discover")}
        >
          <Ionicons name="compass-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Explore</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/create")}
        >
          <Ionicons name="add-circle-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Create</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navItem, styles.navItemActive]}
          onPress={() => (router as any).push("/saved")}
        >
          <Ionicons name="bookmark-outline" size={26} color={Colors.primary} />
          <Text style={[styles.navLabel, styles.navLabelActive]}>Saved</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/profile")}
        >
          <Ionicons name="person-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: Spacing.four,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: Spacing.one,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  addButton: {
    padding: Spacing.one,
  },
  createCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.large,
    padding: Spacing.four,
    marginHorizontal: Spacing.four,
    marginTop: Spacing.three,
    ...Shadow.medium,
  },
  createActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  cancelButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  cancelText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  contentContainer: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.eight,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginTop: Spacing.three,
    marginBottom: Spacing.one,
  },
  emptySub: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: Spacing.six,
  },
  collectionItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    padding: Spacing.three,
    marginBottom: Spacing.two,
    ...Shadow.light,
  },
  collectionAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.three,
  },
  collectionInfo: {
    flex: 1,
  },
  collectionName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Spacing.one,
  },
  collectionCount: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: Spacing.one,
  },
  collectionPublic: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.forestGreen,
    textTransform: "uppercase",
  },
  collectionActions: {
    gap: Spacing.two,
  },
  editButton: {
    padding: Spacing.one,
  },
  deleteButton: {
    padding: Spacing.one,
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: Spacing.two,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 30,
  },
  navItem: {
    alignItems: "center",
    gap: Spacing.one,
    padding: Spacing.two,
  },
  navItemActive: {
  },
  navLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  navLabelActive: {
    color: Colors.primary,
  },
});
