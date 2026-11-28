import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors, Typography } from "@/constants/theme";

export function PasswordStrength({ password }: { password: string }) {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const colors = ["#B7473A", "#A66A22", "#A66A22", "#3E7B27", "#3E7B27"];
  const labels = ["Weak", "Fair", "Fair", "Strong", "Strong"];

  if (!password) return null;
  return (
    <View style={pwStyles.row}>
      {[0, 1, 2, 3].map((i) => (
        <View
          key={i}
          style={[pwStyles.bar, { backgroundColor: i < score ? colors[score] : Colors.border }]}
        />
      ))}
      <Text style={[pwStyles.label, { color: colors[score] }]}>{labels[score]}</Text>
    </View>
  );
}

const pwStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  label: { ...Typography.caption, fontWeight: "700", minWidth: 44 },
});
