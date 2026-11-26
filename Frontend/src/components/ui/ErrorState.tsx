import Feather from "@expo/vector-icons/Feather";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { Colors, Spacing, Typography } from "@/constants/theme";
import { AppButton } from "./AppButton";

export interface ErrorStateProps {
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this right now. Please try again.",
  actionLabel = "Try again",
  onAction,
  onRetry,
}: ErrorStateProps) {
  const handler = onAction ?? onRetry;

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Feather name="alert-circle" size={26} color={Colors.error} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {handler ? (
        <View style={styles.buttonWrap}>
          <AppButton label={actionLabel} onPress={handler} variant="secondary" fullWidth={false} size="sm" />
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
    backgroundColor: Colors.errorLight,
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
