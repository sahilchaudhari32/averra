import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { BorderRadius, Colors, Spacing } from "@/constants/theme";

export type AppButtonVariant = "primary" | "secondary" | "dark" | "outline" | "ghost" | "danger";

export interface AppButtonProps {
  label?: string;
  title?: string;
  onPress?: () => void;
  variant?: AppButtonVariant;
  size?: "sm" | "md" | "lg" | "small" | "medium" | "large";
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const variantContainer: Record<AppButtonVariant, ViewStyle> = {
  primary: { backgroundColor: Colors.forestGreen, borderWidth: 0 },
  secondary: { backgroundColor: Colors.surfaceMuted, borderWidth: 1.5, borderColor: Colors.deepForest },
  dark: { backgroundColor: Colors.deepForest, borderWidth: 0 },
  outline: { backgroundColor: "transparent", borderWidth: 1.5, borderColor: Colors.deepForest },
  ghost: { backgroundColor: "transparent", borderWidth: 0 },
  danger: { backgroundColor: Colors.error, borderWidth: 0 },
};

const variantText: Record<AppButtonVariant, string> = {
  primary: Colors.textOnPrimary,
  secondary: Colors.deepForest,
  dark: Colors.textOnPrimary,
  outline: Colors.deepForest,
  ghost: Colors.forestGreen,
  danger: Colors.textOnPrimary,
};

export function AppButton({
  label,
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  fullWidth = true,
  leftIcon,
  style,
  textStyle,
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const displayLabel = label ?? title ?? "";
  const isSm = size === "sm" || size === "small";
  const isLg = size === "lg" || size === "large";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={displayLabel}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        isSm && styles.sizeSm,
        isLg && styles.sizeLg,
        fullWidth && styles.fullWidth,
        variantContainer[variant],
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variantText[variant]} />
      ) : (
        <>
          {leftIcon}
          <Text
            style={[
              styles.text,
              isSm && styles.textSm,
              { color: variantText[variant] },
              textStyle,
            ]}
          >
            {displayLabel}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.one,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 2,
    borderRadius: BorderRadius.medium,
    minHeight: 48,
  },
  fullWidth: {
    width: "100%",
  },
  sizeSm: {
    minHeight: 36,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  sizeLg: {
    minHeight: 54,
    paddingHorizontal: Spacing.five,
    paddingVertical: Spacing.three,
  },
  text: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  textSm: {
    fontSize: 13,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.85,
  },
});
