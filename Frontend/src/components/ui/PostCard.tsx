import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";
import { AppChip } from "./AppChip";
import { Avatar } from "./Avatar";

export interface PostCardData {
  id: string;
  title: string;
  location: string;
  imageUrl?: string;
  rating?: number;
  provider?: { name: string; avatarUrl?: string | null };
  isHiddenGem?: boolean;
  liked?: boolean;
  saved?: boolean;
}

interface PostCardProps {
  post: PostCardData;
  onPress: () => void;
  onToggleLike?: () => void;
  onToggleSave?: () => void;
}

export function PostCard({ post, onPress, onToggleLike, onToggleSave }: PostCardProps) {
  const imageLabel = post.title + " photo";
  const openLabel = "Open " + post.title;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={openLabel} onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      {post.imageUrl ? (
        <Image accessibilityLabel={imageLabel} cachePolicy="memory-disk" contentFit="cover" source={post.imageUrl} style={styles.image} transition={150} />
      ) : <View style={[styles.image, styles.imageFallback]}><Feather color={Colors.icon} name="image" size={28} /></View>}
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text numberOfLines={2} style={styles.title}>{post.title}</Text>
          {post.isHiddenGem ? <AppChip label="Hidden Gem" /> : null}
        </View>
        <View style={styles.meta}>
          <Feather color={Colors.icon} name="map-pin" size={15} />
          <Text numberOfLines={1} style={styles.location}>{post.location}</Text>
        </View>
        <View style={styles.footer}>
          {post.provider ? <Avatar imageUrl={post.provider.avatarUrl} name={post.provider.name} size={28} /> : <View />}
          <View style={styles.actions}>
            {typeof post.rating === "number" ? <View style={styles.rating}><Feather color={Colors.warning} name="star" size={15} /><Text style={styles.ratingText}>{post.rating.toFixed(1)}</Text></View> : null}
            <Pressable accessibilityRole="button" accessibilityLabel={post.liked ? "Unlike location" : "Like location"} hitSlop={Spacing.one} onPress={onToggleLike} style={styles.action}>
              <Feather color={post.liked ? Colors.error : Colors.icon} name="heart" size={20} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={post.saved ? "Remove saved location" : "Save location"} hitSlop={Spacing.one} onPress={onToggleSave} style={styles.action}>
              <Feather color={post.saved ? Colors.forestGreen : Colors.icon} name="bookmark" size={20} />
            </Pressable>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: BorderRadius.card, borderWidth: 1, overflow: "hidden", ...Shadow.light },
  image: { backgroundColor: Colors.surfaceMuted, height: 196, width: "100%" },
  imageFallback: { alignItems: "center", justifyContent: "center" },
  body: { gap: Spacing.one, padding: Spacing.three },
  titleRow: { alignItems: "flex-start", flexDirection: "row", gap: Spacing.one, justifyContent: "space-between" },
  title: { ...Typography.h3, color: Colors.textPrimary, flex: 1 },
  meta: { alignItems: "center", flexDirection: "row", gap: Spacing.half },
  location: { ...Typography.caption, color: Colors.textSecondary, flex: 1 },
  footer: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginTop: Spacing.half },
  actions: { alignItems: "center", flexDirection: "row", gap: Spacing.one },
  rating: { alignItems: "center", flexDirection: "row", gap: Spacing.half },
  ratingText: { ...Typography.caption, color: Colors.textPrimary, fontWeight: "700" },
  action: { alignItems: "center", justifyContent: "center", minHeight: 44, minWidth: 44 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
