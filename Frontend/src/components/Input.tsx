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
  ...props
}: InputProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          error && { borderColor: Colors.error },
          containerStyle,
        ]}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        {...props}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.four,
  },
  label: {
    fontSize: 14,
    fontWeight: 600,
    color: Colors.textSecondary,
    marginBottom: Spacing.half,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 16,
    color: Colors.text,
    minHeight: 52,
  },
  error: {
    fontSize: 12,
    color: Colors.error,
    marginTop: Spacing.half,
  },
});
