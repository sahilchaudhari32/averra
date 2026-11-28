import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import React from "react";
import { Pressable, Text, View } from "react-native";

import { Colors } from "@/constants/theme";
import type { Post } from "@/services/postService";
import { exploreStyles as styles } from "@/styles/explore.styles";

interface ExploreGridCardProps {
  item: Post;
  index: number;
  onPress: () => void;
}

export function ExploreGridCard({ item, index, onPress }: ExploreGridCardProps) {
  const tall = index % 3 === 0;
  const imageUrl = item.images?.[0]?.url || item.images?.[0]?.thumbnailUrl;
  const locationLabel = item.locationName || item.destinationName || item.countryName || "Hidden spot";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={item.title}
      onPress={onPress}
      style={({ pressed }) => [styles.gridCard, pressed && styles.pressed]}
    >
      <View style={[styles.gridImageWrap, { height: tall ? 168 : 136 }]}>
        {imageUrl ? (
          <Image source={imageUrl} style={styles.gridImage} contentFit="cover" cachePolicy="memory-disk" transition={150} />
        ) : (
          <View style={styles.gridFallback}>
            <Feather name="image" size={24} color={Colors.icon} />
          </View>
        )}
        {item.isHiddenGem ? (
          <View style={styles.gemBadge}>
            <Feather name="award" size={11} color={Colors.textOnDark} />
            <Text style={styles.gemBadgeText}>Gem</Text>
          </View>
        ) : null}
        {typeof item.distanceKm === "number" ? (
          <View style={styles.distancePill}>
            <Text style={styles.distanceText}>{item.distanceKm.toFixed(1)} km</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.gridBody}>
        <Text numberOfLines={2} style={styles.gridTitle}>{item.title}</Text>
        <View style={styles.gridMeta}>
          <Feather name="map-pin" size={12} color={Colors.icon} />
          <Text numberOfLines={1} style={styles.gridLocation}>{locationLabel}</Text>
        </View>
      </View>
    </Pressable>
  );
}
