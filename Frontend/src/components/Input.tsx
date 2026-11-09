import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import { Colors, BorderRadius, Spacing } from "@/constants/theme";

interface InputProps extends Omit<TextInputProps, "style"> {
  label: string;
  error?: string;
  value: string;
  onChangeText: (text: string) => void;
  containerStyle?: ViewStyle;
  secureTextEntry?: boolean;
}

export function Input({
  label,
  error,
  value,
  onChangeText,
  containerStyle,
  secureTextEntry,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          isFocused && styles.inputFocused,
          error ? styles.inputError : null,
        ]}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        placeholderTextColor={Colors.textSecondary}
        onFocus={(e) => {
          setIsFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          onBlur?.(e);
        }}
        {...props}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.four,
    width: "100%",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textSecondary, // Muted gray-green #526454
    marginBottom: Spacing.one,
    letterSpacing: 0.2,
  },
  input: {
    backgroundColor: Colors.surface, // #FFFFFF
    borderWidth: 1.5,
    borderColor: Colors.border, // #D8D0B9
    borderRadius: BorderRadius.medium,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 15,
    color: Colors.textPrimary, // Deep Forest #123524
    minHeight: 50,
  },
  inputFocused: {
    borderColor: Colors.forestGreen, // Forest Green #3E7B27
    backgroundColor: Colors.surface,
  },
  inputError: {
    borderColor: Colors.error, // Accessible Red #B7473A
  },
  error: {
    fontSize: 12,
    color: Colors.error,
    marginTop: Spacing.half,
    fontWeight: "600",
  },
});
