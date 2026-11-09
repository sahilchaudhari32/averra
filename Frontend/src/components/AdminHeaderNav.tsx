import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

export type AdminTab = "dashboard" | "moderation" | "users" | "reports" | "overview";

interface AdminHeaderNavProps {
  activeTab?: AdminTab;
  activeSection?: string;
}

export const AdminHeaderNav: React.FC<AdminHeaderNavProps> = ({ activeTab, activeSection }) => {
  const currentKey = (activeTab || activeSection || "dashboard") === "overview" ? "dashboard" : (activeTab || activeSection || "dashboard");
  const router = useRouter();

  const tabs: { key: AdminTab; label: string; icon: keyof typeof Ionicons.glyphMap; route: string }[] = [
    { key: "dashboard", label: "Overview", icon: "stats-chart", route: "/admin/dashboard" },
    { key: "moderation", label: "Moderation", icon: "shield-checkmark", route: "/admin/moderation" },
    { key: "users", label: "Users", icon: "people", route: "/admin/users" },
    { key: "reports", label: "Reports", icon: "flag", route: "/admin/reports" },
  ];

  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <View style={styles.brandRow}>
          <Text style={styles.brandTitle}>AVERRA</Text>
          <View style={styles.adminBadge}>
            <Text style={styles.adminBadgeText}>ADMIN CONTROL</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.exitButton}
          onPress={() => (router as any).replace("/discover")}
        >
          <Ionicons name="arrow-back" size={16} color={Colors.textSecondary} />
          <Text style={styles.exitText}>Traveler App</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
        {tabs.map((tab) => {
          const isActive = currentKey === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.pill, isActive && styles.pillActive]}
              onPress={() => {
                if (!isActive) {
                  (router as any).replace(tab.route);
                }
              }}
            >
              <Ionicons
                name={tab.icon}
                size={16}
                color={isActive ? "#FFFFFF" : Colors.textSecondary}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.two,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.four,
    marginBottom: Spacing.two,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: 1.5,
  },
  adminBadge: {
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.small,
    marginLeft: 8,
  },
  adminBadgeText: {
    fontSize: 9,
    fontWeight: "700",
    color: Colors.forestGreen,
    letterSpacing: 0.5,
  },
  exitButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  exitText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 4,
    fontWeight: "600",
  },
  tabsRow: {
    paddingHorizontal: Spacing.four,
    gap: 8,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: BorderRadius.large,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pillActive: {
    backgroundColor: Colors.forestGreen,
    borderColor: Colors.forestGreen,
  },
  pillText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  pillTextActive: {
    color: "#FFFFFF",
  },
});

export default AdminHeaderNav;

