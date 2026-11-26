import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import React, { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";
import { AppInput } from "./AppInput";
import { BottomSheet } from "./BottomSheet";

export interface CountryOption {
  code: string;
  name: string;
  flagUrl?: string;
  flag?: string;
}

export interface CountryPickerSheetProps {
  visible: boolean;
  countries: CountryOption[];
  selectedCode?: string;
  onClose: () => void;
  onSelect: (country: CountryOption) => void;
}

export function CountryPickerSheet({
  visible,
  countries,
  selectedCode,
  onClose,
  onSelect,
}: CountryPickerSheetProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const seen = new Set<string>();
    const unique = countries.filter((c) => {
      const key = `${c.code}-${c.name}`.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const q = query.trim().toLowerCase();
    if (!q) return unique;
    return unique.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q),
    );
  }, [countries, query]);

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Select Destination Country">
      <View style={styles.searchWrap}>
        <AppInput
          placeholder="Search country..."
          value={query}
          onChangeText={setQuery}
          leftIcon={<Feather name="search" size={16} color={Colors.textSecondary} />}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item, index) => `${item.code}-${item.name}-${index}`}
        scrollEnabled={false}
        renderItem={({ item }) => {
          const isSelected = item.code === selectedCode;
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onSelect(item);
                onClose();
              }}
              style={[styles.row, isSelected && styles.rowSelected]}
            >
              <View style={styles.left}>
                {item.flagUrl ? (
                  <Image source={{ uri: item.flagUrl }} style={styles.flag} contentFit="cover" />
                ) : item.flag ? (
                  <Text style={styles.flagEmoji}>{item.flag}</Text>
                ) : (
                  <Feather name="globe" size={18} color={Colors.textSecondary} />
                )}
                <Text style={[styles.name, isSelected && styles.nameSelected]}>{item.name}</Text>
              </View>
              {isSelected ? <Feather name="check" size={18} color={Colors.forestGreen} /> : null}
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>No matching countries found.</Text>
        }
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    marginBottom: Spacing.three,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.two + 2,
    paddingHorizontal: Spacing.three,
    borderRadius: BorderRadius.medium,
  },
  rowSelected: {
    backgroundColor: Colors.successLight,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
  },
  flag: {
    width: 26,
    height: 18,
    borderRadius: 3,
    backgroundColor: Colors.surfaceMuted,
  },
  flagEmoji: {
    fontSize: 18,
  },
  name: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  nameSelected: {
    fontWeight: "700",
    color: Colors.forestGreen,
  },
  empty: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingVertical: Spacing.five,
  },
});
