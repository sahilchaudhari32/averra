import { useEffect, useState } from "react";
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { BorderRadius, Colors, Motion } from "@/constants/theme";

interface SkeletonProps {
  height?: number;
  width?: number | string;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export function Skeleton({
  height = 16,
  width = "100%",
  borderRadius = BorderRadius.small,
  style,
}: SkeletonProps) {
  const [opacity] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { duration: Motion.deliberate, toValue: 0.95, useNativeDriver: true }),
        Animated.timing(opacity, { duration: Motion.deliberate, toValue: 0.45, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <View accessibilityLabel="Loading content" accessibilityRole="progressbar" style={[styles.clip, { height, width, borderRadius }, style]}>
      <Animated.View style={[styles.shimmer, { opacity }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { backgroundColor: Colors.shimmerBase, overflow: "hidden" },
  shimmer: { backgroundColor: Colors.shimmerHighlight, flex: 1 },
});
