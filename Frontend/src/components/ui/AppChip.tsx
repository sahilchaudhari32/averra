import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";

interface AppChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function AppChip({
  label,
  selected = false,
  onPress,
  onRemove,
  style,
}: AppChipProps) {
  const content = (
    <>
      <Text numberOfLines={1} style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
      {onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={"Remove " + label}
          hitSlop={Spacing.one}
          onPress={onRemove}
          style={styles.remove}
        >
          <Feather color={selected ? Colors.textPrimary : Colors.icon} name="x" size={14} />
        </Pressable>
      ) : null}
    </>
  );

  if (!onPress) {
    return <View style={[styles.chip, selected && styles.selected, style]}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed, style]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: Colors.surfaceMuted,
    borderColor: Colors.border,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    flexDirection: "row",
    gap: Spacing.half,
    minHeight: 32,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  selected: { backgroundColor: Colors.sageGreen, borderColor: Colors.sageGreen },
  label: { ...Typography.caption, color: Colors.textPrimary },
  selectedLabel: { color: Colors.textPrimary, fontWeight: "700" },
  remove: { alignItems: "center", justifyContent: "center", minHeight: 20, minWidth: 20 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
});
