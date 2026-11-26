import React, { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";
import { Colors, Typography } from "@/constants/theme";

const AnimText = Animated.createAnimatedComponent(
  require("react-native").Text
);

export default function SplashRoot() {
  return <SplashScreen />;
}

// Separated to allow hook usage
function SplashScreen() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  const logoScale = useSharedValue(0.9);
  const logoOpacity = useSharedValue(0);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  useEffect(() => {
    // Animate logo in
    logoOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.quad) });
    logoScale.value = withSequence(
      withTiming(1, { duration: 500, easing: Easing.out(Easing.back(1.2)) }),
    );
  }, [logoOpacity, logoScale]);

  useEffect(() => {
    if (isLoading) return;

    const minTimer = setTimeout(() => {
      if (!isAuthenticated) {
        (router as any).replace("/login");
      } else if (user?.role === "admin") {
        (router as any).replace("/admin/dashboard");
      } else if (user?.role === "insider") {
        (router as any).replace("/host/dashboard");
      } else {
        (router as any).replace("/discover");
      }
    }, 2200);

    return () => clearTimeout(minTimer);
  }, [isAuthenticated, isLoading, user, router]);

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <StatusBar style="light" />

      {/* Subtle radial glow behind logo */}
      <View style={styles.glowCircle} />

      <View style={styles.content}>
        {/* Logo */}
        <Animated.View style={[styles.logoWrapper, logoStyle]}>
          <Image
            source={require("../../assets/images/averra-mascot.png")}
            style={styles.mascotLogo}
            resizeMode="contain"
            accessibilityLabel="AVERRA mascot logo"
          />
        </Animated.View>

        {/* Wordmark */}
        <Animated.Text
          entering={FadeInUp.delay(500).duration(400)}
          style={styles.wordmark}
        >
          AVERRA
        </Animated.Text>

        {/* Tagline */}
        <Animated.Text
          entering={FadeIn.delay(750).duration(400)}
          style={styles.tagline}
        >
          Discover Beyond the Ordinary
        </Animated.Text>
      </View>

      {/* Dot loader */}
      <Animated.View
        entering={FadeIn.delay(1200).duration(300)}
        style={styles.footer}
      >
        <View style={styles.dot} />
        <View style={[styles.dot, styles.dotMid]} />
        <View style={styles.dot} />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.deepForest,
    alignItems: "center",
    justifyContent: "center",
  },
  glowCircle: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: Colors.forestGreen,
    opacity: 0.12,
    top: "50%",
    left: "50%",
    transform: [{ translateX: -160 }, { translateY: -200 }],
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  logoWrapper: {
    width: 220,
    height: 230,
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  mascotLogo: {
    width: "100%",
    height: "100%",
  },
  wordmark: {
    ...Typography.display,
    color: Colors.warmCream,
    letterSpacing: 6,
    marginBottom: 8,
    textAlign: "center",
  },
  tagline: {
    ...Typography.body,
    color: Colors.sageGreen,
    letterSpacing: 0.6,
    textAlign: "center",
    fontStyle: "italic",
    opacity: 0.9,
  },
  footer: {
    position: "absolute",
    bottom: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.sageGreen,
    opacity: 0.5,
  },
  dotMid: {
    opacity: 1,
    backgroundColor: Colors.warmCream,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
