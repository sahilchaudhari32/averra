import Feather from "@expo/vector-icons/Feather";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";

export type TouristTab = "home" | "explore" | "create" | "saved" | "profile";

interface TouristBottomNavProps {
  activeTab?: TouristTab;
  currentTab?: TouristTab;
}

const TABS: Array<{
  key: TouristTab;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  route: string;
}> = [
  { key: "home", label: "Home", icon: "home", route: "/discover" },
  { key: "explore", label: "Explore", icon: "compass", route: "/explore" },
  { key: "create", label: "Create", icon: "plus", route: "/create" },
  { key: "saved", label: "Saved", icon: "bookmark", route: "/saved" },
  { key: "profile", label: "Profile", icon: "user", route: "/profile" },
];

export const TouristBottomNav: React.FC<TouristBottomNavProps> = ({ activeTab, currentTab }) => {
  const current = activeTab || currentTab || "home";
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, Platform.OS === "ios" ? Spacing.three : Spacing.one) },
      ]}
    >
      <View style={styles.inner}>
        {TABS.map((tab) => {
          const isActive = current === tab.key;
          const isCreate = tab.key === "create";

          if (isCreate) {
            return (
              <Pressable
                key={tab.key}
                accessibilityRole="button"
                accessibilityLabel="Create new post"
                onPress={() => {
                  if (!isActive) {
                    (router as any).push(tab.route);
                  }
                }}
                style={({ pressed }) => [
                  styles.createButton,
                  isActive && styles.createButtonActive,
                  pressed && styles.pressed,
                ]}
              >
                <Feather name="plus" size={22} color={Colors.textOnPrimary} />
              </Pressable>
            );
          }

          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
              onPress={() => {
                if (!isActive) {
                  (router as any).replace(tab.route);
                }
              }}
              style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}
            >
              <Feather
                name={tab.icon}
                size={21}
                color={isActive ? Colors.forestGreen : Colors.textMuted}
              />
              <Text
                style={[
                  styles.label,
                  {
                    color: isActive ? Colors.forestGreen : Colors.textMuted,
                    fontWeight: isActive ? "700" : "500",
                  },
                ]}
              >
                {tab.label}
              </Text>
              {isActive ? <View style={styles.activeDot} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.one,
  },
  inner: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: Spacing.one,
  },
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    minWidth: 56,
    paddingVertical: Spacing.half,
  },
  createButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.forestGreen,
    alignItems: "center",
    justifyContent: "center",
    ...Shadow.medium,
  },
  createButtonActive: {
    backgroundColor: Colors.deepForest,
  },
  label: {
    ...Typography.caption,
    fontSize: 11,
    marginTop: 3,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.forestGreen,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
});

export default TouristBottomNav;
