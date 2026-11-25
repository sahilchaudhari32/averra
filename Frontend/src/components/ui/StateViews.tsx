import Feather from "@expo/vector-icons/Feather";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { Colors, Spacing, Typography } from "@/constants/theme";
import { AppButton } from "./AppButton";

interface StateViewProps {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({ title, message, actionLabel, onAction, style }: StateViewProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.iconCircle}><Feather color={Colors.forestGreen} name="map-pin" size={22} /></View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? <AppButton fullWidth={false} label={actionLabel} onPress={onAction} size="medium" /> : null}
    </View>
  );
}

export function ErrorState({ title, message, actionLabel = "Try again", onAction, style }: StateViewProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={[styles.iconCircle, styles.errorCircle]}><Feather color={Colors.error} name="alert-circle" size={22} /></View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
      {onAction ? <AppButton fullWidth={false} label={actionLabel} onPress={onAction} size="medium" variant="secondary" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: Spacing.two, justifyContent: "center", padding: Spacing.six },
  iconCircle: { alignItems: "center", backgroundColor: Colors.successLight, borderRadius: 999, height: 48, justifyContent: "center", width: 48 },
  errorCircle: { backgroundColor: Colors.errorLight },
  title: { ...Typography.h3, color: Colors.textPrimary, textAlign: "center" },
  message: { ...Typography.body, color: Colors.textSecondary, maxWidth: 360, textAlign: "center" },
});
