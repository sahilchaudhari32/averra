import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  type ViewStyle,
  type TextStyle,
} from "react-native";

import { Colors, BorderRadius, Spacing } from "@/constants/theme";

export type ButtonVariant = "primary" | "secondary" | "dark" | "outline" | "ghost" | "danger";

interface ButtonProps {
  title: string;
  onPress?: (e?: any) => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const variantStyles: Record<ButtonVariant, ViewStyle> = {
  // Primary button: Forest Green (#3E7B27), white text
  primary: {
    backgroundColor: Colors.forestGreen, // #3E7B27
    borderWidth: 0,
  },
  // Secondary button: cream surface with Deep Forest text and border
  secondary: {
    backgroundColor: Colors.surfaceMuted, // #F6F0E1 soft cream
    borderWidth: 1.5,
    borderColor: Colors.deepForest, // #123524
  },
  // Dark button: Deep Forest (#123524) background with cream/white text
  dark: {
    backgroundColor: Colors.deepForest, // #123524
    borderWidth: 0,
  },
  // Outline button: transparent surface with Deep Forest text and border
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: Colors.deepForest, // #123524
  },
  ghost: {
    backgroundColor: "transparent",
    borderWidth: 0,
  },
  danger: {
    backgroundColor: Colors.error, // #B7473A
    borderWidth: 0,
  },
};

const variantTextColors: Record<ButtonVariant, string> = {
  primary: Colors.textOnPrimary, // #FFFFFF
  secondary: Colors.deepForest, // #123524
  dark: Colors.warmCream, // #EFE3C2
  outline: Colors.deepForest, // #123524
  ghost: Colors.deepForest, // #123524
  danger: Colors.textOnPrimary, // #FFFFFF
};

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  style,
  textStyle,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        variantStyles[variant],
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={isDisabled ? undefined : onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isDisabled ? Colors.textSecondary : variantTextColors[variant]}
        />
      ) : (
        <Text
          style={[
            styles.text,
            { color: isDisabled ? Colors.textSecondary : variantTextColors[variant] },
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 50,
    borderRadius: BorderRadius.medium,
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  disabled: {
    backgroundColor: Colors.disabled, // #A9AD9E muted neutral
    borderColor: Colors.disabled,
    opacity: 0.7,
  },
  text: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
