import React from "react";
import { Image, Text } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { authStyles as styles } from "@/styles/auth.styles";

interface AuthBrandHeaderProps {
  tagline?: string;
  compact?: boolean;
}

export function AuthBrandHeader({ tagline, compact = false }: AuthBrandHeaderProps) {
  return (
    <Animated.View entering={FadeInDown.duration(450)} style={styles.logoWrap}>
      <Image
        source={require("../../../assets/images/averra-mascot.png")}
        style={compact ? styles.logoSmall : styles.logoLarge}
        resizeMode="contain"
        accessibilityLabel="AVERRA logo"
      />
      <Text style={styles.wordmark}>AVERRA</Text>
      {tagline ? <Text style={styles.tagline}>{tagline}</Text> : null}
    </Animated.View>
  );
}
