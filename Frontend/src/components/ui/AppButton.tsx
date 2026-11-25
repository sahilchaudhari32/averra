import Feather from "@expo/vector-icons/Feather";
import type { ComponentProps } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";

type IconName = ComponentProps<typeof Feather>["name"];
export type AppButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface AppButtonProps {
  label: string;
  onPress?: () => void;
  variant?: AppButtonVariant;
  size?: "small" | "medium" | "large";
  icon?: IconName;
  iconPosition?: "left" | "right";
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const variantStyle = StyleSheet.create({
  primary: { backgroundColor: Colors.forestGreen, borderColor: Colors.forestGreen },
  secondary: { backgroundColor: Colors.surface, borderColor: Colors.forestGreen },
  ghost: { backgroundColor: Colors.surfaceMuted, borderColor: Colors.surfaceMuted },
  danger: { backgroundColor: Colors.error, borderColor: Colors.error },
});

const textColor: Record<AppButtonVariant, string> = {
  primary: Colors.textOnPrimary,
  secondary: Colors.forestGreen,
  ghost: Colors.textPrimary,
  danger: Colors.textOnPrimary,
};

export function AppButton({
  label,
  onPress,
  variant = "primary",
  size = "large",
  icon,
  iconPosition = "left",
  loading = false,
  disabled = false,
  fullWidth = true,
  accessibilityLabel,
  style,
  textStyle,
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const iconColor = isDisabled ? Colors.textSecondary : textColor[variant];
  const renderedIcon = icon ? <Feather name={icon} color={iconColor} size={18} /> : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[size],
        variantStyle[variant],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={iconColor} />
      ) : (
        <View style={styles.content}>
          {iconPosition === "left" ? renderedIcon : null}
          <Text style={[styles.label, { color: iconColor }, textStyle]} numberOfLines={1}>
            {label}
          </Text>
          {iconPosition === "right" ? renderedIcon : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: Spacing.four,
  },
  small: { minHeight: 44, paddingHorizontal: Spacing.three },
  medium: { minHeight: 48, paddingHorizontal: Spacing.four },
  large: { minHeight: 52, paddingHorizontal: Spacing.five },
  fullWidth: { alignSelf: "stretch" },
  content: { alignItems: "center", flexDirection: "row", gap: Spacing.one, justifyContent: "center" },
  label: { ...Typography.bodyStrong, textAlign: "center" },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  disabled: { backgroundColor: Colors.disabled, borderColor: Colors.disabled, opacity: 0.7 },
});
