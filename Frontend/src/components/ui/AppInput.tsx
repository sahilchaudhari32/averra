import Feather from "@expo/vector-icons/Feather";
import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";

export interface AppInputProps extends Omit<TextInputProps, "style"> {
  label?: string;
  error?: string;
  required?: boolean;
  secure?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  style?: StyleProp<TextStyle>;
}

export function AppInput({
  label,
  error,
  required = false,
  secure = false,
  secureTextEntry,
  leftIcon,
  rightIcon,
  containerStyle,
  inputStyle,
  style,
  onFocus,
  onBlur,
  multiline,
  ...props
}: AppInputProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(Boolean(secure || secureTextEntry));
  const isSecure = Boolean(secure || secureTextEntry);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}

      <View
        style={[
          styles.inputWrap,
          multiline && styles.multilineWrap,
          focused && styles.focused,
          error ? styles.errorBorder : null,
        ]}
      >
        {leftIcon ? <View style={styles.iconLeft}>{leftIcon}</View> : null}
        <TextInput
          style={[styles.input, multiline && styles.multilineInput, inputStyle, style]}
          placeholderTextColor={Colors.textMuted}
          secureTextEntry={isSecure ? hidden : false}
          multiline={multiline}
          textAlignVertical={multiline ? "top" : "center"}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...props}
        />
        {isSecure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            onPress={() => setHidden((prev) => !prev)}
            style={styles.iconRight}
          >
            <Feather name={hidden ? "eye" : "eye-off"} size={18} color={Colors.textSecondary} />
          </Pressable>
        ) : rightIcon ? (
          <View style={styles.iconRight}>{rightIcon}</View>
        ) : null}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: Spacing.half + 2,
  },
  label: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  required: {
    color: Colors.error,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    paddingHorizontal: Spacing.three,
    minHeight: 48,
  },
  multilineWrap: {
    alignItems: "flex-start",
    minHeight: 96,
    paddingVertical: Spacing.two,
  },
  focused: {
    borderColor: Colors.forestGreen,
  },
  errorBorder: {
    borderColor: Colors.error,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
    paddingVertical: Spacing.one,
  },
  multilineInput: {
    minHeight: 76,
    paddingTop: 0,
  },
  iconLeft: {
    marginRight: Spacing.two,
  },
  iconRight: {
    marginLeft: Spacing.two,
    padding: 4,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
  },
});
