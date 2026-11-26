import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors, Spacing } from "@/constants/theme";

export type InsiderTab = "dashboard" | "listings" | "bookings" | "profile";

interface InsiderBottomNavProps {
  activeTab?: InsiderTab;
  currentTab?: InsiderTab;
}

export const InsiderBottomNav: React.FC<InsiderBottomNavProps> = ({ activeTab, currentTab }) => {
  const current = activeTab || currentTab || "dashboard";
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const tabs: { key: InsiderTab; label: string; icon: keyof typeof Ionicons.glyphMap; iconOutline: keyof typeof Ionicons.glyphMap; route: string }[] = [
    { key: "dashboard", label: "Dashboard", icon: "grid", iconOutline: "grid-outline", route: "/host/dashboard" },
    { key: "listings", label: "Listings", icon: "albums", iconOutline: "albums-outline", route: "/host/experiences" },
    { key: "bookings", label: "Bookings", icon: "calendar", iconOutline: "calendar-outline", route: "/host/bookings" },
    { key: "profile", label: "Profile", icon: "person", iconOutline: "person-outline", route: "/profile" },
  ];

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, Platform.OS === "ios" ? 18 : 8) }]}>
      <View style={styles.inner}>
        {tabs.map((tab) => {
          const isActive = current === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabButton}
              activeOpacity={0.7}
              onPress={() => {
                if (!isActive) {
                  (router as any).replace(tab.route);
                }
              }}
            >
              <Ionicons
                name={isActive ? tab.icon : tab.iconOutline}
                size={22}
                color={isActive ? Colors.forestGreen : Colors.textSecondary}
              />
              <Text
                style={[
                  styles.label,
                  {
                    color: isActive ? Colors.forestGreen : Colors.textSecondary,
                    fontWeight: isActive ? "700" : "500",
                  },
                ]}
              >
                {tab.label}
              </Text>
              {isActive && <View style={styles.activeDot} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surfaceMuted, // #F6F0E1 clean cream surface
    borderTopWidth: 1,
    borderTopColor: Colors.border, // #D8D0B9
    paddingBottom: Platform.OS === "ios" ? 24 : 12,
    paddingTop: 8,
  },
  inner: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.half,
    minWidth: 70,
  },
  label: {
    fontSize: 11,
    marginTop: 3,
    letterSpacing: 0.1,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.forestGreen, // #3E7B27
    marginTop: 2,
  },
});

export default InsiderBottomNav;
