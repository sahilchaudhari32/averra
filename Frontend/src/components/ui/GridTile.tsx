import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { BorderRadius, Colors, Typography } from "@/constants/theme";

interface GridTileProps {
  title: string;
  imageUrl?: string;
  badge?: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export function GridTile({ title, imageUrl, badge, onPress, style }: GridTileProps) {
  const imageLabel = title + " photo";
  const openLabel = "Open " + title;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={openLabel} onPress={onPress} style={({ pressed }) => [styles.tile, pressed && styles.pressed, style]}>
      {imageUrl ? <Image accessibilityLabel={imageLabel} cachePolicy="memory-disk" contentFit="cover" source={imageUrl} style={StyleSheet.absoluteFill} transition={150} /> : <View style={styles.fallback}><Feather color={Colors.icon} name="image" size={24} /></View>}
      <View style={styles.scrim} />
      <Text numberOfLines={2} style={styles.title}>{title}</Text>
      {badge ? <View style={styles.badge}><Text style={styles.badgeText}>{badge}</Text></View> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { aspectRatio: 1, backgroundColor: Colors.surfaceMuted, borderRadius: BorderRadius.card, overflow: "hidden" },
  fallback: { alignItems: "center", flex: 1, justifyContent: "center" },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: Colors.overlay, opacity: 0.45 },
  title: { ...Typography.bodyStrong, bottom: 12, color: Colors.textOnPrimary, left: 12, position: "absolute", right: 12 },
  badge: { backgroundColor: Colors.sageGreen, borderRadius: BorderRadius.small, left: 8, paddingHorizontal: 8, paddingVertical: 4, position: "absolute", top: 8 },
  badgeText: { ...Typography.caption, color: Colors.textPrimary, fontSize: 10, fontWeight: "700" },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
