import { StyleSheet, Text, TouchableOpacity, View, type ViewStyle } from "react-native";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";

interface EmptyStateProps {
  title: string;
  subtitle?: string;
  actionTitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  containerStyle?: ViewStyle;
}

export function EmptyState({
  title,
  subtitle,
  actionTitle,
  actionLabel,
  onAction,
  containerStyle,
}: EmptyStateProps) {
  const btnText = actionTitle || actionLabel;

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {btnText && onAction && (
        <TouchableOpacity style={styles.actionBtn} onPress={onAction}>
          <Text style={styles.actionBtnText}>{btnText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    padding: Spacing.six,
    gap: Spacing.two,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 360,
  },
  actionBtn: {
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    backgroundColor: Colors.forestGreen,
    borderRadius: BorderRadius.medium,
  },
  actionBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
