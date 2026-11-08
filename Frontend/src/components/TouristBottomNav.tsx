import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

export type TouristTab = "home" | "explore" | "saved" | "trips" | "profile";

interface TouristBottomNavProps {
  activeTab?: TouristTab;
  currentTab?: TouristTab;
}

export const TouristBottomNav: React.FC<TouristBottomNavProps> = ({ activeTab, currentTab }) => {
  const current = activeTab || currentTab || "home";
  const router = useRouter();

  const tabs: { key: TouristTab; label: string; icon: keyof typeof Ionicons.glyphMap; iconOutline: keyof typeof Ionicons.glyphMap; route: string }[] = [
    { key: "home", label: "Home", icon: "compass", iconOutline: "compass-outline", route: "/discover" },
    { key: "explore", label: "Explore", icon: "search", iconOutline: "search-outline", route: "/explore" },
    { key: "saved", label: "Saved", icon: "heart", iconOutline: "heart-outline", route: "/saved" },
    { key: "trips", label: "My Trips", icon: "map", iconOutline: "map-outline", route: "/itinerary" },
    { key: "profile", label: "Profile", icon: "person", iconOutline: "person-outline", route: "/profile" },
  ];

  return (
    <View style={styles.container}>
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
                color={isActive ? Colors.primary : Colors.textSecondary}
              />
              <Text
                style={[
                  styles.label,
                  { color: isActive ? Colors.primary : Colors.textSecondary, fontWeight: isActive ? "700" : "500" },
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
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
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
    minWidth: 64,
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
    backgroundColor: Colors.secondary,
    marginTop: 2,
  },
});

export default TouristBottomNav;

