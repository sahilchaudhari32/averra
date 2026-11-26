import React, { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

import { BorderRadius, Colors, Spacing } from "@/constants/theme";

export interface FollowButtonProps {
  isFollowing: boolean;
  onChange: (next: boolean) => Promise<boolean | void> | boolean | void;
  disabled?: boolean;
  size?: "sm" | "md";
}

export function FollowButton({
  isFollowing,
  onChange,
  disabled = false,
  size = "sm",
}: FollowButtonProps) {
  const [busy, setBusy] = useState(false);

  const handlePress = async () => {
    if (busy || disabled) return;
    try {
      setBusy(true);
      await onChange(!isFollowing);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isFollowing ? "Unfollow" : "Follow"}
      onPress={handlePress}
      disabled={busy || disabled}
      style={({ pressed }) => [
        styles.btn,
        size === "md" && styles.btnMd,
        isFollowing ? styles.following : styles.notFollowing,
        pressed && styles.pressed,
      ]}
    >
      {busy ? (
        <ActivityIndicator
          size="small"
          color={isFollowing ? Colors.deepForest : Colors.textOnPrimary}
        />
      ) : (
        <Text style={[styles.text, isFollowing ? styles.followingText : styles.notFollowingText]}>
          {isFollowing ? "Following" : "Follow"}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.half + 2,
    minWidth: 86,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  btnMd: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.one + 2,
    minWidth: 104,
  },
  notFollowing: {
    backgroundColor: Colors.forestGreen,
    borderColor: Colors.forestGreen,
  },
  following: {
    backgroundColor: Colors.surfaceMuted,
    borderColor: Colors.border,
  },
  pressed: {
    opacity: 0.82,
  },
  text: {
    fontSize: 12,
    fontWeight: "700",
  },
  notFollowingText: {
    color: Colors.textOnPrimary,
  },
  followingText: {
    color: Colors.deepForest,
  },
});
