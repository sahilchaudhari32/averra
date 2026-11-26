import Feather from "@expo/vector-icons/Feather";
import React from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { Colors, Spacing, Typography } from "@/constants/theme";
import { AppButton } from "./AppButton";

export interface EmptyStateProps {
  title: string;
  message?: string;
  subtitle?: string;
  icon?: keyof typeof Feather.glyphMap;
  actionLabel?: string;
  actionTitle?: string;
  onAction?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}

export function EmptyState({
  title,
  message,
  subtitle,
  icon = "compass",
  actionLabel,
  actionTitle,
  onAction,
  containerStyle,
}: EmptyStateProps) {
  const body = message ?? subtitle;
  const buttonText = actionLabel ?? actionTitle;

  return (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.iconCircle}>
        <Feather name={icon} size={26} color={Colors.forestGreen} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {body ? <Text style={styles.message}>{body}</Text> : null}
      {buttonText && onAction ? (
        <View style={styles.buttonWrap}>
          <AppButton label={buttonText} onPress={onAction} fullWidth={false} size="sm" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.six,
    paddingHorizontal: Spacing.five,
    gap: Spacing.two,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.secondaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.one,
  },
  title: {
    ...Typography.h3,
    color: Colors.deepForest,
    textAlign: "center",
  },
  message: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: "center",
    maxWidth: 320,
  },
  buttonWrap: {
    marginTop: Spacing.two,
  },
});
