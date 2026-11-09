import {
  StyleSheet,
  ActivityIndicator,
  View,
  type ViewStyle,
} from "react-native";

import { Colors, Spacing } from "@/constants/theme";

interface LoadingProps {
  size?: "small" | "large";
  containerStyle?: ViewStyle;
}

export function Loading({ size = "large", containerStyle }: LoadingProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      <ActivityIndicator
        size={size === "large" ? "large" : "small"}
        color={Colors.forestGreen}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.six,
  },
});
