import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";
import { Avatar } from "./Avatar";

export interface PostCardData {
  id: string;
  title: string;
  location: string;
  imageUrl?: string;
  rating?: number;
  provider?: {
    name: string;
    avatarUrl?: string;
  };
  isHiddenGem?: boolean;
  liked?: boolean;
  saved?: boolean;
}

export interface PostCardProps {
  post: PostCardData;
  onPress?: () => void;
  onToggleLike?: () => void;
  onToggleSave?: () => void;
}

export function PostCard({ post, onPress, onToggleLike, onToggleSave }: PostCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={post.title}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.imageWrap}>
        {post.imageUrl ? (
          <Image source={{ uri: post.imageUrl }} style={styles.image} contentFit="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Feather name="image" size={28} color={Colors.textMuted} />
          </View>
        )}

        {post.isHiddenGem ? (
          <View style={styles.gemBadge}>
            <Feather name="compass" size={11} color={Colors.textOnPrimary} />
            <Text style={styles.gemText}>Hidden Gem</Text>
          </View>
        ) : null}

        <View style={styles.actionsOverlay}>
          {onToggleLike ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={post.liked ? "Unlike post" : "Like post"}
              onPress={onToggleLike}
              style={styles.iconBtn}
            >
              <Feather
                name="heart"
                size={16}
                color={post.liked ? Colors.error : Colors.deepForest}
              />
            </Pressable>
          ) : null}
          {onToggleSave ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={post.saved ? "Remove from saved" : "Save post"}
              onPress={onToggleSave}
              style={styles.iconBtn}
            >
              <Feather
                name="bookmark"
                size={16}
                color={post.saved ? Colors.forestGreen : Colors.deepForest}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {post.title}
        </Text>
        <View style={styles.locationRow}>
          <Feather name="map-pin" size={12} color={Colors.forestGreen} />
          <Text style={styles.location} numberOfLines={1}>
            {post.location}
          </Text>
        </View>

        <View style={styles.footer}>
          {post.provider ? (
            <View style={styles.providerRow}>
              <Avatar imageUrl={post.provider.avatarUrl} name={post.provider.name} size={22} />
              <Text style={styles.providerName} numberOfLines={1}>
                {post.provider.name}
              </Text>
            </View>
          ) : (
            <View />
          )}

          {typeof post.rating === "number" && post.rating > 0 ? (
            <View style={styles.ratingRow}>
              <Feather name="star" size={12} color={Colors.warning} />
              <Text style={styles.ratingText}>{post.rating.toFixed(1)}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.card,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: "hidden",
    ...Shadow.light,
  },
  pressed: {
    opacity: 0.94,
  },
  imageWrap: {
    height: 176,
    backgroundColor: Colors.surfaceMuted,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  gemBadge: {
    position: "absolute",
    top: Spacing.two,
    left: Spacing.two,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.deepForest,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  gemText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textOnPrimary,
  },
  actionsOverlay: {
    position: "absolute",
    top: Spacing.two,
    right: Spacing.two,
    flexDirection: "row",
    gap: Spacing.one,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    padding: Spacing.three,
    gap: Spacing.one,
  },
  title: {
    ...Typography.h3,
    color: Colors.deepForest,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  location: {
    ...Typography.caption,
    color: Colors.textSecondary,
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: Spacing.half,
  },
  providerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    flex: 1,
    paddingRight: Spacing.two,
  },
  providerName: {
    ...Typography.caption,
    color: Colors.textSecondary,
    flex: 1,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  ratingText: {
    ...Typography.caption,
    fontWeight: "700",
    color: Colors.deepForest,
  },
});
