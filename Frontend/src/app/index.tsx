import React, { useEffect, useState } from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { Colors } from "@/constants/theme";

export default function IndexScreen() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [minSplashDone, setMinSplashDone] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinSplashDone(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!minSplashDone || isLoading) return;

    if (!isAuthenticated) {
      (router as any).replace("/login");
    } else if (user?.role === "tourist") {
      (router as any).replace("/discover");
    } else if (user?.role === "insider") {
      (router as any).replace("/host/dashboard");
    } else if (user?.role === "admin") {
      (router as any).replace("/admin/dashboard");
    } else {
      (router as any).replace("/discover");
    }
  }, [minSplashDone, isAuthenticated, isLoading, user, router]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.content}>
        {/* Official AVERRA turtle mascot logo */}
        <View style={styles.logoWrapper}>
          <Image
            source={require("../../assets/images/averra-mascot.png")}
            style={styles.mascotLogo}
            resizeMode="contain"
            accessibilityLabel="AVERRA mascot logo"
          />
        </View>

        {/* Brand Name in Warm Cream */}
        <Text style={styles.brandTitle}>AVERRA</Text>

        {/* Tagline */}
        <Text style={styles.tagline}>Discover Beyond the Ordinary.</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.dotIndicator} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.deepForest, // #123524
    alignItems: "center",
    justifyContent: "center",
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
  brandTitle: {
    fontSize: 34,
    fontWeight: "800",
    color: Colors.warmCream, // #EFE3C2
    letterSpacing: 4,
    marginBottom: 8,
    textAlign: "center",
  },
  tagline: {
    fontSize: 14,
    color: Colors.warmCream, // #EFE3C2
    letterSpacing: 0.8,
    textAlign: "center",
    opacity: 0.9,
    fontStyle: "italic",
  },
  footer: {
    position: "absolute",
    bottom: 40,
    alignItems: "center",
  },
  dotIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent, // Sage Green #85A947
    opacity: 0.6,
  },
});
