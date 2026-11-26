import React from "react";
import { View, Text, StyleSheet, Image, ScrollView } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/Button";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";

export default function OnboardingScreen() {
  const router = useRouter();

  const features = [
    {
      icon: "compass" as const,
      title: "Authentic Local Insiders",
      desc: "Connect directly with local experts and storytellers across India.",
    },
    {
      icon: "leaf" as const,
      title: "Beyond Tourist Trails",
      desc: "Explore handcrafted workshops, culinary walks, and hidden heritage.",
    },
    {
      icon: "shield-checkmark" as const,
      title: "Verified Experiences",
      desc: "Every listing is moderated for safety, quality, and cultural authenticity.",
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Image
            source={require("../../assets/images/averra-mascot.png")}
            style={styles.mascot}
            resizeMode="contain"
            accessibilityLabel="AVERRA mascot"
          />
          <Text style={styles.brandTitle}>AVERRA</Text>
          <Text style={styles.tagline}>Discover Beyond the Ordinary</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.headline}>Experience the Soul of India</Text>
          <Text style={styles.subheadline}>
            Step off the beaten path and journey into stories, traditions, and memories guided by real locals.
          </Text>

          <View style={styles.featuresList}>
            {features.map((f, idx) => (
              <View key={idx} style={styles.featureItem}>
                <View style={styles.featureIconWrap}>
                  <Ionicons name={f.icon} size={20} color={Colors.forestGreen} />
                </View>
                <View style={styles.featureTextWrap}>
                  <Text style={styles.featureTitle}>{f.title}</Text>
                  <Text style={styles.featureDesc}>{f.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.actionRow}>
            <Button
              title="Get Started"
              onPress={() => (router as any).push("/signup")}
              style={styles.primaryBtn}
            />
            <Button
              title="Sign In"
              variant="outline"
              onPress={() => (router as any).push("/login")}
              style={styles.secondaryBtn}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background, // Warm Cream #EFE3C2
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
    alignItems: "center",
    justifyContent: "center",
    maxWidth: 480,
    width: "100%",
    alignSelf: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.four,
  },
  mascot: {
    width: 110,
    height: 115,
    marginBottom: Spacing.two,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: 3,
    color: Colors.textPrimary, // Deep Forest #123524
  },
  tagline: {
    fontSize: 13,
    color: Colors.textSecondary, // Muted gray-green #526454
    fontStyle: "italic",
    marginTop: Spacing.half,
  },
  card: {
    width: "100%",
    backgroundColor: Colors.surface, // #FFFFFF
    borderRadius: BorderRadius.large,
    padding: Spacing.five,
    borderWidth: 1,
    borderColor: Colors.border, // #D8D0B9
  },
  headline: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.textPrimary, // #123524
    marginBottom: Spacing.one,
  },
  subheadline: {
    fontSize: 13,
    color: Colors.textSecondary, // #526454
    lineHeight: 19,
    marginBottom: Spacing.four,
  },
  featuresList: {
    gap: Spacing.three,
    marginBottom: Spacing.five,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.three,
  },
  featureIconWrap: {
    width: 38,
    height: 38,
    borderRadius: BorderRadius.medium,
    backgroundColor: Colors.surfaceMuted, // #F6F0E1
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  featureTextWrap: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  actionRow: {
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  primaryBtn: {
    width: "100%",
  },
  secondaryBtn: {
    width: "100%",
  },
});
