import { StyleSheet, Text, View, type ViewStyle } from "react-native";

import { Colors, Spacing } from "@/constants/theme";

interface EmptyStateProps {
  title: string;
  subtitle?: string;
  containerStyle?: ViewStyle;
}

export function EmptyState({
  title,
  subtitle,
  containerStyle,
}: EmptyStateProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    padding: Spacing.six,
    gap: Spacing.three,
  },
  title: {
    fontSize: 18,
    fontWeight: 600,
    color: Colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});
