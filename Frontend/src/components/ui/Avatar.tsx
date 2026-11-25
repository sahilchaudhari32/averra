import { Image } from "expo-image";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { Colors, Typography } from "@/constants/theme";

interface AvatarProps {
  name: string;
  imageUrl?: string | null;
  size?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const initialsFor = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

export function Avatar({
  name,
  imageUrl,
  size = 44,
  style,
  accessibilityLabel,
}: AvatarProps) {
  const imageStyle = { borderRadius: size / 2, height: size, width: size };
  const label = accessibilityLabel ?? name + "'s avatar";

  if (imageUrl) {
    return (
      <Image
        accessible
        accessibilityLabel={label}
        cachePolicy="memory-disk"
        contentFit="cover"
        source={imageUrl}
        style={[imageStyle, styles.image, style as never]}
        transition={150}
      />
    );
  }

  return (
    <View accessible accessibilityLabel={label} style={[styles.fallback, imageStyle, style]}>
      <Text style={[styles.initials, { fontSize: Math.max(12, size * 0.34) }]}>
        {initialsFor(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: Colors.surfaceMuted },
  fallback: { alignItems: "center", backgroundColor: Colors.sageGreen, justifyContent: "center" },
  initials: { ...Typography.bodyStrong, color: Colors.deepForest },
});
