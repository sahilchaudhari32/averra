import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

interface DemoBadgeProps {
  label?: string;
  size?: "small" | "medium";
}

export const DemoBadge: React.FC<DemoBadgeProps> = ({
  label = "Demo Preview",
  size = "small",
}) => {
  return (
    <View style={[styles.badge, size === "medium" && styles.badgeMedium]}>
      <View style={styles.dot} />
      <Text style={[styles.text, size === "medium" && styles.textMedium]}>
        {label}
      </Text>
    </View>
  );
};

export const DemoBanner: React.FC<{ message?: string }> = ({
  message = "DEMO PREVIEW — sample data, not real listings",
}) => {
  return (
    <View style={styles.bannerContainer}>
      <View style={styles.bannerDot} />
      <Text style={styles.bannerText}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.one,
    paddingVertical: 2,
    borderRadius: BorderRadius.small,
    alignSelf: "flex-start",
  },
  badgeMedium: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent, // Sage Green #85A947
    marginRight: 6,
  },
  text: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.textPrimary, // Deep Forest #123524
    letterSpacing: 0.3,
  },
  textMedium: {
    fontSize: 12,
  },
  bannerContainer: {
    backgroundColor: Colors.surfaceMuted,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 6,
    paddingHorizontal: Spacing.three,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  bannerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent, // Sage Green #85A947
    marginRight: 8,
  },
  bannerText: {
    fontSize: 11,
    color: Colors.textSecondary, // #526454
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});

export default DemoBadge;
