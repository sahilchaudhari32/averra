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
    backgroundColor: "#FDF8F0",
    borderWidth: 1,
    borderColor: "#D9A66B",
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
    backgroundColor: "#D99A37",
    marginRight: 6,
  },
  text: {
    fontSize: 11,
    fontFamily: "System",
    fontWeight: "600",
    color: "#243B32",
    letterSpacing: 0.3,
  },
  textMedium: {
    fontSize: 12,
  },
  bannerContainer: {
    backgroundColor: "#FAF3E8",
    borderBottomWidth: 1,
    borderColor: "#EADDC8",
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
    backgroundColor: "#D99A37",
    marginRight: 8,
  },
  bannerText: {
    fontSize: 11,
    color: "#737B70",
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});

export default DemoBadge;

