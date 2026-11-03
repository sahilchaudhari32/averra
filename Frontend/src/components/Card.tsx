import { StyleSheet, Text, View, type ViewStyle } from "react-native";

import { Colors, BorderRadius, Spacing, Shadow } from "@/constants/theme";

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function Card({ children, style }: CardProps) {
  return (
    <View style={[styles.card, style]}>{children}</View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    padding: Spacing.four,
    ...Shadow.light,
  },
});
