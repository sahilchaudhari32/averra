import React from "react";
import { Pressable, StyleSheet, Text, type StyleProp, type TextStyle, type ViewStyle } from "react-native";

import { BorderRadius, Colors, Spacing } from "@/constants/theme";

export interface AppChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  leftIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function AppChip({
  label,
  selected = false,
  onPress,
  leftIcon,
  style,
  textStyle,
}: AppChipProps) {
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : "text"}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        pressed && onPress && styles.pressed,
        style,
      ]}
    >
      {leftIcon}
      <Text style={[styles.text, selected && styles.selectedText, textStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.half + 2,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  selected: {
    backgroundColor: Colors.forestGreen,
    borderColor: Colors.forestGreen,
  },
  pressed: {
    opacity: 0.85,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  selectedText: {
    color: Colors.textOnPrimary,
  },
});
