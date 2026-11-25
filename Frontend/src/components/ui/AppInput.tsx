import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";

interface AppInputProps extends Omit<TextInputProps, "style"> {
  label: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  secure?: boolean;
  required?: boolean;
}

export function AppInput({
  label,
  error,
  containerStyle,
  secure = false,
  required = false,
  onFocus,
  onBlur,
  secureTextEntry,
  accessibilityLabel,
  ...inputProps
}: AppInputProps) {
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isSecure = secure || secureTextEntry;

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.required}> *</Text> : null}
      </Text>
      <View style={[styles.inputWrap, focused && styles.focused, error && styles.inputError]}>
        <TextInput
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={error}
          placeholderTextColor={Colors.textMuted}
          selectionColor={Colors.forestGreen}
          style={styles.input}
          secureTextEntry={Boolean(isSecure && !passwordVisible)}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />
        {isSecure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? "Hide password" : "Show password"}
            hitSlop={Spacing.one}
            onPress={() => setPasswordVisible((visible) => !visible)}
            style={({ pressed }) => [styles.passwordToggle, pressed && styles.pressed]}
          >
            <Feather
              name={passwordVisible ? "eye-off" : "eye"}
              color={Colors.icon}
              size={20}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: "stretch", gap: Spacing.half },
  label: { ...Typography.label, color: Colors.textPrimary },
  required: { color: Colors.error },
  inputWrap: {
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    flexDirection: "row",
    minHeight: 52,
  },
  input: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
    minHeight: 50,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  focused: { borderColor: Colors.forestGreen, borderWidth: 2 },
  inputError: { borderColor: Colors.error },
  passwordToggle: { alignItems: "center", justifyContent: "center", minHeight: 44, minWidth: 44 },
  error: { ...Typography.caption, color: Colors.error, marginTop: Spacing.half },
  pressed: { opacity: 0.85 },
});
