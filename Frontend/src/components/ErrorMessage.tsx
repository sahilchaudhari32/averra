import { StyleSheet, Text, View, type ViewStyle } from "react-native";

import { Colors, Spacing } from "@/constants/theme";
import { Button } from "./Button";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  containerStyle?: ViewStyle;
}

export function ErrorMessage({
  message,
  onRetry,
  containerStyle,
}: ErrorMessageProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.message}>{message}</Text>
      {onRetry && (
        <Button title="Try again" onPress={onRetry} variant="outline" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    padding: Spacing.six,
    gap: Spacing.three,
  },
  message: {
    fontSize: 14,
    color: Colors.error,
    textAlign: "center",
  },
});
