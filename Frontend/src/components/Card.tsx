import React from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";

import { Colors, BorderRadius, Spacing, Shadow } from "@/constants/theme";

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: "surface" | "cream";
}

export function Card({ children, style, variant = "surface" }: CardProps) {
  return (
    <View
      style={[
        styles.card,
        variant === "cream" ? styles.creamCard : styles.surfaceCard,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.large,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.border, // #D8D0B9
    ...Shadow.light,
  },
  surfaceCard: {
    backgroundColor: Colors.surface, // #FFFFFF
  },
  creamCard: {
    backgroundColor: Colors.surfaceMuted, // #F6F0E1 soft cream
  },
});
