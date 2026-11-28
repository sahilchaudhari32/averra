import { Image } from "expo-image";
import React from "react";
import { FlatList, Linking, Pressable, Text, View } from "react-native";

import { AppButton, AppChip, Avatar, SectionHeader } from "@/components/ui";
import type { Post } from "@/services/postService";
import { exploreStyles as styles } from "@/styles/explore.styles";

export type SearchUser = {
  _id: string;
  name: string;
  username?: string;
  avatarUrl?: string;
  role?: string;
  bio?: string;
};

interface ExploreHeaderProps {
  isSearching: boolean;
  searchFocused: boolean;
  recentSearches: string[];
  permissionState: "checking" | "granted" | "denied" | "blocked" | "gps_off";
  countryName: string;
  matchedUsers: SearchUser[];
  nearbyGems: Post[];
  postsCount: number;
  hasCoords: boolean;
  onSelectRecent: (term: string) => void;
  onRetryLocation: () => void;
  onOpenUser: (id: string) => void;
  onOpenPost: (id: string) => void;
}

export function ExploreHeader({
  isSearching, searchFocused, recentSearches, permissionState, countryName,
  matchedUsers, nearbyGems, postsCount, hasCoords,
  onSelectRecent, onRetryLocation, onOpenUser, onOpenPost,
}: ExploreHeaderProps) {
  return (
    <View style={styles.headerBlock}>
      {!isSearching && searchFocused && recentSearches.length > 0 ? (
        <View style={styles.recentSection}>
          <SectionHeader title="Recent searches" />
          <View style={styles.recentChips}>
            {recentSearches.map((term) => (
              <AppChip key={term} label={term} onPress={() => onSelectRecent(term)} />
            ))}
          </View>
        </View>
      ) : null}

      {!isSearching && permissionState !== "granted" && permissionState !== "checking" ? (
        <View style={styles.permissionBanner}>
          <View style={styles.permissionTextWrap}>
            <Text style={styles.permissionTitle}>
              {permissionState === "gps_off" ? "Turn on GPS for nearby gems" : "Enable location for nearby discoveries"}
            </Text>
            <Text style={styles.permissionSub}>Showing popular places in {countryName} instead.</Text>
          </View>
          <AppButton
            fullWidth={false}
            size="small"
            variant="secondary"
            label={permissionState === "denied" ? "Allow" : "Open settings"}
            onPress={() => (permissionState === "denied" ? onRetryLocation() : Linking.openSettings().catch(() => {}))}
          />
        </View>
      ) : null}

      {isSearching && matchedUsers.length > 0 ? (
        <View style={styles.usersSection}>
          <SectionHeader title="Explorers & Guides" />
          <FlatList
            horizontal
            data={matchedUsers}
            keyExtractor={(u) => u._id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.usersList}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`View profile of ${item.name}`}
                onPress={() => onOpenUser(item._id)}
                style={({ pressed }) => [styles.userCard, pressed && styles.pressed]}
              >
                <Avatar imageUrl={item.avatarUrl} name={item.name} size={44} />
                <Text numberOfLines={1} style={styles.userName}>{item.name}</Text>
                {item.username ? <Text numberOfLines={1} style={styles.userHandle}>@{item.username}</Text> : null}
              </Pressable>
            )}
          />
        </View>
      ) : null}

      {!isSearching && nearbyGems.length > 0 ? (
        <View style={styles.gemsSection}>
          <SectionHeader title="Nearby Hidden Gems" />
          <FlatList
            horizontal
            data={nearbyGems}
            keyExtractor={(item) => item._id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.usersList}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={() => onOpenPost(item._id)}
                style={({ pressed }) => [styles.gemStripCard, pressed && styles.pressed]}
              >
                <Image source={item.images?.[0]?.url || item.images?.[0]?.thumbnailUrl} style={styles.gemStripImg} contentFit="cover" cachePolicy="memory-disk" />
                <View style={styles.gemStripOverlay}>
                  <AppChip label="Hidden Gem" />
                  <Text numberOfLines={1} style={styles.gemStripTitle}>{item.title}</Text>
                  {typeof item.distanceKm === "number" ? <Text style={styles.gemStripDist}>{item.distanceKm.toFixed(1)} km away</Text> : null}
                </View>
              </Pressable>
            )}
          />
        </View>
      ) : null}

      <SectionHeader
        title={isSearching ? `Search results (${postsCount})` : hasCoords ? "Nearby Locations" : `Popular in ${countryName}`}
      />
    </View>
  );
}
