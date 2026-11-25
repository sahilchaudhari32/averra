import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Animated } from "react-native";

import { Motion } from "@/constants/theme";
import { AppButton } from "./AppButton";

interface FollowButtonProps {
  isFollowing: boolean;
  onChange: (nextValue: boolean) => Promise<boolean | void>;
  disabled?: boolean;
}

export function FollowButton({ isFollowing, onChange, disabled = false }: FollowButtonProps) {
  const [optimisticValue, setOptimisticValue] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [scale] = useState(() => new Animated.Value(1));
  const following = optimisticValue ?? isFollowing;

  const handlePress = async () => {
    if (loading || disabled) return;

    const originalValue = following;
    const nextValue = !originalValue;
    setOptimisticValue(nextValue);
    setLoading(true);

    if (nextValue) {
      Animated.sequence([
        Animated.timing(scale, { duration: Motion.fast, toValue: 1.15, useNativeDriver: true }),
        Animated.timing(scale, { duration: Motion.fast, toValue: 1, useNativeDriver: true }),
      ]).start();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }

    try {
      const confirmedValue = await onChange(nextValue);
      setOptimisticValue(typeof confirmedValue === "boolean" ? confirmedValue : nextValue);
    } catch {
      setOptimisticValue(originalValue);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <AppButton
        disabled={disabled}
        fullWidth={false}
        label={following ? "Following" : "Follow"}
        loading={loading}
        onPress={handlePress}
        size="small"
        variant={following ? "primary" : "secondary"}
      />
    </Animated.View>
  );
}
