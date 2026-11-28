import Feather from "@expo/vector-icons/Feather";
import React from "react";
import { Pressable, Text, View } from "react-native";

import { AppButton, Avatar } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { profileStyles as styles } from "@/styles/profile.styles";

export type ProfileTab = "posts" | "gems" | "reviews" | "saved";

interface ProfileHeaderProps {
  user: { userId: string; name: string; username?: string; bio?: string; avatarUrl?: string };
  totalPosts: number;
  followersCount: number;
  followingCount: number;
  activeTab: ProfileTab;
  onSelectTab: (tab: ProfileTab) => void;
  onPressFollowers: () => void;
  onPressFollowing: () => void;
  onPressEdit: () => void;
}

const TABS: Array<{ key: ProfileTab; label: string; icon: keyof typeof Feather.glyphMap }> = [
  { key: "posts", label: "Posts", icon: "grid" },
  { key: "gems", label: "Gems", icon: "award" },
  { key: "reviews", label: "Reviews", icon: "star" },
  { key: "saved", label: "Saved", icon: "bookmark" },
];

export function ProfileHeader({
  user, totalPosts, followersCount, followingCount, activeTab,
  onSelectTab, onPressFollowers, onPressFollowing, onPressEdit,
}: ProfileHeaderProps) {
  return (
    <View style={styles.headerContent}>
      <View style={styles.identityRow}>
        <View style={styles.identityText}>
          <Text style={styles.name}>{user.name}</Text>
          {user.username ? <Text style={styles.username}>@{user.username}</Text> : null}
          {user.bio ? <Text numberOfLines={3} style={styles.bio}>{user.bio}</Text> : <Text style={styles.bioMuted}>Explorer on AVERRA</Text>}
        </View>
        <Avatar imageUrl={user.avatarUrl} name={user.name} size={88} />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{totalPosts}</Text>
          <Text style={styles.statLabel}>Posts</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Followers: ${followersCount}`} onPress={onPressFollowers} style={styles.statBox}>
          <Text style={styles.statVal}>{followersCount}</Text>
          <Text style={styles.statLabel}>Followers</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`Following: ${followingCount}`} onPress={onPressFollowing} style={styles.statBox}>
          <Text style={styles.statVal}>{followingCount}</Text>
          <Text style={styles.statLabel}>Following</Text>
        </Pressable>
      </View>

      <AppButton label="Edit Profile" variant="secondary" onPress={onPressEdit} />

      <View style={styles.tabsRow}>
        {TABS.map((tab) => {
          const selected = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected }}
              onPress={() => onSelectTab(tab.key)}
              style={[styles.tabBtn, selected && styles.tabBtnActive]}
            >
              <Feather name={tab.icon} size={18} color={selected ? Colors.forestGreen : Colors.textMuted} />
              <Text style={[styles.tabText, selected && styles.tabTextActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
