import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import React from "react";
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, Pressable, Text, View } from "react-native";

import { AppChip, PostCard, SectionHeader } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { Destination, FeaturedBanner } from "@/services/destinationService";
import type { Post } from "@/services/postService";
import { BANNER_HEIGHT, discoverStyles as styles } from "@/styles/discover.styles";
import { mapPostToCard } from "@/utils/postMappers";

interface DiscoverHeaderProps {
  countryName: string;
  banners: FeaturedBanner[];
  bannerIndex: number;
  bannerListRef: React.RefObject<FlatList<FeaturedBanner> | null>;
  onBannerScrollEnd: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
  hiddenGems: Post[];
  destinations: Destination[];
  likedIds: Record<string, boolean>;
  savedIds: Record<string, boolean>;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onOpenPost: (id: string) => void;
  onOpenLocation: (id: string) => void;
}

export function DiscoverHeader({
  countryName, banners, bannerIndex, bannerListRef, onBannerScrollEnd,
  hiddenGems, destinations, likedIds, savedIds,
  onToggleLike, onToggleSave, onOpenPost, onOpenLocation,
}: DiscoverHeaderProps) {
  return (
    <View style={styles.listHeader}>
      {banners.length > 0 ? (
        <View style={styles.carouselWrapper}>
          <FlatList
            ref={bannerListRef}
            data={banners}
            keyExtractor={(item) => item.id}
            pagingEnabled
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            onMomentumScrollEnd={onBannerScrollEnd}
            getItemLayout={(_, index) => ({ length: BANNER_HEIGHT, offset: BANNER_HEIGHT * index, index })}
            style={styles.carouselList}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={() => item.destinationId && onOpenLocation(item.destinationId)}
                style={styles.bannerCard}
              >
                {item.imageUrl ? <Image source={item.imageUrl} style={styles.bannerImage} contentFit="cover" cachePolicy="memory-disk" transition={200} /> : null}
                <View style={styles.bannerOverlay}>
                  <View style={styles.bannerTopRow}>
                    {item.isSponsored ? (
                      <View style={styles.sponsoredBadge}>
                        <Text style={styles.sponsoredText}>{item.sponsoredLabel || "Sponsored"}</Text>
                      </View>
                    ) : item.tag ? <AppChip label={item.tag} /> : <View />}
                  </View>
                  <Text numberOfLines={1} style={styles.bannerTitle}>{item.title}</Text>
                  {item.subtitle ? <Text numberOfLines={2} style={styles.bannerSubtitle}>{item.subtitle}</Text> : null}
                </View>
              </Pressable>
            )}
          />
          {banners.length > 1 ? (
            <View style={styles.dotsColumn}>
              {banners.map((b, idx) => <View key={b.id} style={[styles.dot, idx === bannerIndex && styles.dotActive]} />)}
            </View>
          ) : null}
        </View>
      ) : null}

      {hiddenGems.length > 0 ? (
        <View style={styles.sectionBlock}>
          <SectionHeader title={`Hidden Gems in ${countryName}`} />
          <FlatList
            horizontal
            data={hiddenGems}
            keyExtractor={(item) => item._id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <View style={styles.horizontalCardWrap}>
                <PostCard
                  post={mapPostToCard(item, likedIds, savedIds)}
                  onPress={() => onOpenPost(item._id)}
                  onToggleLike={() => onToggleLike(item._id)}
                  onToggleSave={() => onToggleSave(item._id)}
                />
              </View>
            )}
          />
        </View>
      ) : null}

      {destinations.length > 0 ? (
        <View style={styles.sectionBlock}>
          <SectionHeader title={`Popular Destinations in ${countryName}`} />
          <FlatList
            horizontal
            data={destinations}
            keyExtractor={(item) => item._id || item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item, index }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.name}`}
                onPress={() => onOpenLocation(item.id || item._id)}
                style={({ pressed }) => [styles.destCard, pressed && styles.pressed]}
              >
                {item.heroImage ? (
                  <Image source={item.heroImage} style={styles.destImage} contentFit="cover" cachePolicy="memory-disk" transition={150} />
                ) : (
                  <View style={[styles.destImage, styles.destFallback]}>
                    <Feather name="map-pin" size={28} color={Colors.warmCream} />
                  </View>
                )}
                <View style={styles.destBody}>
                  <View style={styles.destRankRow}>
                    <AppChip label={`#${index + 1}`} />
                    {item.rankingLabel ? <Text numberOfLines={1} style={styles.destRankLabel}>{item.rankingLabel}</Text> : null}
                  </View>
                  <Text numberOfLines={1} style={styles.destTitle}>{item.name}</Text>
                  <Text numberOfLines={2} style={styles.destDesc}>{item.shortDescription}</Text>
                </View>
              </Pressable>
            )}
          />
        </View>
      ) : null}

      <View style={styles.feedHeadingWrap}>
        <SectionHeader title={`All Travel Locations in ${countryName}`} />
      </View>
    </View>
  );
}
