import Feather from "@expo/vector-icons/Feather";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";

interface ToastProps {
  visible: boolean;
  message: string;
  variant?: "success" | "error" | "info";
  onDismiss: () => void;
  duration?: number;
}

export function Toast({
  visible,
  message,
  variant = "success",
  onDismiss,
  duration = 3000,
}: ToastProps) {
  useEffect(() => {
    if (!visible) return;
    const timeout = setTimeout(onDismiss, duration);
    return () => clearTimeout(timeout);
  }, [duration, onDismiss, visible]);

  if (!visible) return null;

  const icon = variant === "error" ? "alert-circle" : variant === "info" ? "info" : "check-circle";
  const iconColor = variant === "error" ? Colors.error : Colors.forestGreen;

  return (
    <View accessibilityLiveRegion="polite" pointerEvents="box-none" style={styles.root}>
      <Pressable accessibilityRole="button" accessibilityLabel="Dismiss notification" onPress={onDismiss} style={styles.toast}>
        <Feather color={iconColor} name={icon} size={20} />
        <Text style={styles.message}>{message}</Text>
        <Feather color={Colors.icon} name="x" size={18} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { bottom: Spacing.five, left: Spacing.three, position: "absolute", right: Spacing.three, zIndex: 50 },
  toast: { alignItems: "center", backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: BorderRadius.medium, borderWidth: 1, flexDirection: "row", gap: Spacing.two, minHeight: 52, paddingHorizontal: Spacing.three, ...Shadow.medium },
  message: { ...Typography.bodyStrong, color: Colors.textPrimary, flex: 1 },
});
