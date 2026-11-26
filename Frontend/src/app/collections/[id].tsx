import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EmptyState, ErrorState, HeaderBar, Skeleton } from "@/components/ui";
import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";
import { collectionService, type Collection } from "@/services/collectionService";

export default function CollectionDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const collectionId = (params.id as string) || "";

  const [collection, setCollection] = useState<Collection | null>(null);
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadCollection = useCallback(
    async (targetPage = 1, append = false) => {
      if (!collectionId) return;
      try {
        if (targetPage === 1 && !append) setLoading(true);
        setError("");
        const [colRes, bmRes] = await Promise.all([
          targetPage === 1 ? collectionService.getCollectionById(collectionId) : Promise.resolve(null),
          collectionService.getBookmarks(collectionId, { page: targetPage, limit: 24 }),
        ]);
        if (colRes?.collection) {
          setCollection(colRes.collection);
        }
        setBookmarks((prev) => (append ? [...prev, ...(bmRes.bookmarks || [])] : bmRes.bookmarks || []));
        setPage(targetPage);
        setTotalPages(bmRes.totalPages || 1);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load collection.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [collectionId]
  );

  useEffect(() => {
    loadCollection(1, false);
  }, [loadCollection]);

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <HeaderBar title={collection?.name || "Collection"} onBack={() => router.back()} />

      {loading ? (
        <View style={styles.skeletonWrap}>
          <View style={styles.skeletonRow}>
            <Skeleton height={110} style={{ flex: 1 }} />
            <Skeleton height={110} style={{ flex: 1 }} />
            <Skeleton height={110} style={{ flex: 1 }} />
          </View>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <ErrorState
            title="Could not load collection"
            message={error}
            onAction={() => loadCollection(1, false)}
          />
        </View>
      ) : (
        <FlatList
          data={bookmarks}
          numColumns={3}
          keyExtractor={(item, idx) => item._id || `${idx}`}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          onEndReached={() => {
            if (page < totalPages) {
              loadCollection(page + 1, true);
            }
          }}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadCollection(1, false);
              }}
              tintColor={Colors.forestGreen}
            />
          }
          ListHeaderComponent={
            collection?.description ? (
              <Text style={styles.description}>{collection.description}</Text>
            ) : undefined
          }
          ListEmptyComponent={
            <EmptyState
              title="No saved places here yet"
              message="Tap the bookmark icon on any post to add it to this collection."
              actionLabel="Explore places"
              onAction={() => (router as any).push("/discover")}
            />
          }
          renderItem={({ item }) => {
            const target = item.targetId || item.post || item;
            const postId = typeof target === "string" ? target : target?._id;
            const img = target?.images?.[0]?.thumbnailUrl || target?.images?.[0]?.url;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={target?.title || "Saved place"}
                onPress={() => {
                  if (postId) (router as any).push(`/post/${postId}`);
                }}
                style={styles.tile}
              >
                {img ? (
                  <Image source={img} style={styles.tileImg} contentFit="cover" cachePolicy="memory-disk" />
                ) : (
                  <View style={styles.tileFallback}>
                    <Feather name="map-pin" size={20} color={Colors.icon} />
                  </View>
                )}
              </Pressable>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  skeletonWrap: {
    padding: Spacing.three,
  },
  skeletonRow: {
    flexDirection: "row",
    gap: Spacing.half,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  description: {
    ...Typography.body,
    color: Colors.textSecondary,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.two,
  },
  gridContent: {
    paddingTop: Spacing.two,
    paddingBottom: Spacing.six,
  },
  gridRow: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.half,
    marginBottom: Spacing.half,
  },
  tile: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: "33%",
    borderRadius: BorderRadius.small,
    overflow: "hidden",
    backgroundColor: Colors.surfaceMuted,
  },
  tileImg: {
    width: "100%",
    height: "100%",
  },
  tileFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
