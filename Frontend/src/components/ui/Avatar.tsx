import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { Colors } from "@/constants/theme";

export interface AvatarProps {
  imageUrl?: string | null;
  name?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function Avatar({ imageUrl, name = "Explorer", size = 40, style }: AvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "E";

  const radius = size / 2;

  if (imageUrl) {
    return (
      <Image
        source={{ uri: imageUrl }}
        style={[
          styles.image,
          { width: size, height: size, borderRadius: radius },
          style as any,
        ]}
        contentFit="cover"
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius: radius },
        style,
      ]}
    >
      <Text style={[styles.initials, { fontSize: Math.max(12, Math.round(size * 0.36)) }]}>
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: Colors.surfaceMuted,
  },
  fallback: {
    backgroundColor: Colors.secondaryLight,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  initials: {
    fontWeight: "700",
    color: Colors.deepForest,
  },
});
