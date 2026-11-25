import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { Colors, Spacing, Typography } from "@/constants/theme";
import { AppInput } from "./AppInput";
import { BottomSheet } from "./BottomSheet";

export interface CountryOption {
  code: string;
  name: string;
  flagUrl?: string;
}

interface CountryPickerSheetProps {
  countries: CountryOption[];
  selectedCode?: string;
  visible: boolean;
  onClose: () => void;
  onSelect: (country: CountryOption) => void;
}

export function CountryPickerSheet({
  countries,
  selectedCode,
  visible,
  onClose,
  onSelect,
}: CountryPickerSheetProps) {
  const [query, setQuery] = useState("");
  const filteredCountries = useMemo(
    () => countries.filter((country) => country.name.toLowerCase().includes(query.trim().toLowerCase())),
    [countries, query]
  );

  return (
    <BottomSheet onClose={onClose} title="Choose country" visible={visible}>
      <View style={styles.search}>
        <AppInput
          accessibilityLabel="Search countries"
          label="Search"
          onChangeText={setQuery}
          placeholder="Search countries"
          returnKeyType="search"
          value={query}
        />
      </View>
      <FlatList
        data={filteredCountries}
        initialNumToRender={16}
        keyExtractor={(item) => item.code}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={styles.empty}>No countries match your search.</Text>}
        renderItem={({ item }) => {
          const selected = item.code === selectedCode;
          const flagLabel = item.name + " flag";
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={item.name}
              accessibilityState={{ checked: selected }}
              onPress={() => {
                onSelect(item);
                onClose();
              }}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              {item.flagUrl ? (
                <Image accessibilityLabel={flagLabel} contentFit="cover" source={item.flagUrl} style={styles.flagImage} />
              ) : (
                <View style={styles.flagFallback}><Text style={styles.flagCode}>{item.code}</Text></View>
              )}
              <Text style={styles.countryName}>{item.name}</Text>
              {selected ? <Feather color={Colors.forestGreen} name="check" size={20} /> : null}
            </Pressable>
          );
        }}
        style={styles.list}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  search: { paddingHorizontal: Spacing.four, paddingBottom: Spacing.one },
  list: { paddingHorizontal: Spacing.four },
  row: { alignItems: "center", borderBottomColor: Colors.borderLight, borderBottomWidth: 1, flexDirection: "row", gap: Spacing.two, minHeight: 56 },
  flagImage: { borderRadius: 999, height: 28, width: 28 },
  flagFallback: { alignItems: "center", backgroundColor: Colors.surfaceMuted, borderRadius: 999, height: 28, justifyContent: "center", width: 28 },
  flagCode: { ...Typography.caption, color: Colors.textPrimary, fontSize: 9 },
  countryName: { ...Typography.body, color: Colors.textPrimary, flex: 1 },
  empty: { ...Typography.body, color: Colors.textSecondary, paddingVertical: Spacing.six, textAlign: "center" },
  pressed: { backgroundColor: Colors.surfaceMuted, opacity: 0.85 },
});
