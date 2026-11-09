import React from "react";
import { StyleSheet, Text, TouchableOpacity, type ViewStyle } from "react-native";

import { Colors, BorderRadius, Spacing } from "@/constants/theme";

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

export function Chip({ label, selected = false, onPress, style }: ChipProps) {
  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.7 : 1}
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.container,
        selected && styles.selected,
        style,
      ]}
    >
      <Text style={[styles.text, selected && styles.selectedText]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surfaceMuted, // #F6F0E1 soft cream
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderWidth: 1,
    borderColor: Colors.border, // #D8D0B9
  },
  selected: {
    backgroundColor: Colors.forestGreen, // #3E7B27
    borderColor: Colors.forestGreen,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary, // #526454
  },
  selectedText: {
    color: Colors.textOnPrimary, // #FFFFFF
  },
});
