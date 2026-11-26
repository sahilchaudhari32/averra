import Feather from "@expo/vector-icons/Feather";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";

export interface ToastProps {
  visible: boolean;
  message: string;
  variant?: "success" | "error" | "info";
  onDismiss?: () => void;
  duration?: number;
}

export function Toast({
  visible,
  message,
  variant = "info",
  onDismiss,
  duration = 3200,
}: ToastProps) {
  useEffect(() => {
    if (!visible || !onDismiss) return;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [visible, onDismiss, duration]);

  if (!visible || !message) return null;

  const bg =
    variant === "success"
      ? Colors.forestGreen
      : variant === "error"
      ? Colors.error
      : Colors.deepForest;

  const icon: keyof typeof Feather.glyphMap =
    variant === "success"
      ? "check-circle"
      : variant === "error"
      ? "alert-circle"
      : "info";

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <Pressable
        onPress={onDismiss}
        style={[styles.toast, { backgroundColor: bg }]}
      >
        <Feather name={icon} size={18} color={Colors.textOnPrimary} />
        <Text style={styles.text} numberOfLines={3}>
          {message}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: Spacing.six,
    left: Spacing.four,
    right: Spacing.four,
    zIndex: 999,
    alignItems: "center",
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.medium,
    width: "100%",
    ...Shadow.medium,
  },
  text: {
    ...Typography.label,
    color: Colors.textOnPrimary,
    flex: 1,
  },
});
