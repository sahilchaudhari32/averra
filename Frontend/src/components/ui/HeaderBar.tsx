import Feather from "@expo/vector-icons/Feather";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Colors, Spacing, Typography } from "@/constants/theme";

interface HeaderBarProps {
  title?: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  onBack?: () => void;
}

export function HeaderBar({ title, subtitle, left, right, onBack }: HeaderBarProps) {
  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={Spacing.one}
            onPress={onBack}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
          >
            <Feather color={Colors.textPrimary} name="arrow-left" size={22} />
          </Pressable>
        ) : left}
      </View>
      {title ? (
        <View style={styles.copy}>
          <Text numberOfLines={1} style={styles.title}>{title}</Text>
          {subtitle ? <Text numberOfLines={1} style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      ) : <View style={styles.copy} />}
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { alignItems: "center", flexDirection: "row", minHeight: 52, paddingHorizontal: Spacing.three },
  side: { alignItems: "flex-start", flex: 1, minHeight: 44, justifyContent: "center" },
  right: { alignItems: "flex-end" },
  copy: { alignItems: "center", flex: 2, gap: Spacing.half, justifyContent: "center" },
  title: { ...Typography.h3, color: Colors.textPrimary, textAlign: "center" },
  subtitle: { ...Typography.caption, color: Colors.textSecondary, textAlign: "center" },
  iconButton: { alignItems: "center", justifyContent: "center", minHeight: 44, minWidth: 44 },
  pressed: { opacity: 0.85 },
});
