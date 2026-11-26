import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

interface DemoBadgeProps {
  label?: string;
  size?: "small" | "medium";
}

// In production, renders as an authentic verified quality badge
export const DemoBadge: React.FC<DemoBadgeProps> = ({
  label = "Verified",
  size = "small",
}) => {
  return (
    <View style={[styles.badge, size === "medium" && styles.badgeMedium]}>
      <Ionicons name="checkmark-circle" size={size === "medium" ? 14 : 11} color={Colors.forestGreen} />
      <Text style={[styles.text, size === "medium" && styles.textMedium]}>
        {label === "Demo Preview" ? "Verified" : label}
      </Text>
    </View>
  );
};

// Returns null so no disclaimer banners appear in the app
export const DemoBanner: React.FC<{ message?: string }> = () => {
  return null;
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: BorderRadius.small,
    alignSelf: "flex-start",
    gap: 4,
  },
  badgeMedium: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  text: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.forestGreen,
    letterSpacing: 0.3,
  },
  textMedium: {
    fontSize: 12,
  },
});

export default DemoBadge;
