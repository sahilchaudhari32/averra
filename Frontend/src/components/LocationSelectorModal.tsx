import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { destinationService, Destination } from "@/services/destinationService";
import { locationService } from "@/services/locationService";
import type { Location } from "@/services/locationService";

interface LocationSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  selectedLocation: string; // Destination id or city name
  onSelectLocation: (location: { id: string; name: string; isCityOnly?: boolean }) => void;
}

export const LocationSelectorModal: React.FC<LocationSelectorModalProps> = ({
  visible,
  onClose,
  selectedLocation,
  onSelectLocation,
}) => {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Location[]>([]);
  const [searching, setSearching] = useState(false);
  const [loadingDestinations, setLoadingDestinations] = useState(true);

  useEffect(() => {
    if (visible) {
      loadDestinations();
      setSearchQuery("");
      setSearchResults([]);
    }
  }, [visible]);

  const loadDestinations = async () => {
    try {
      setLoadingDestinations(true);
      const data = await destinationService.list();
      setDestinations(data);
    } catch (e) {
      console.error("Failed to load destinations:", e);
    } finally {
      setLoadingDestinations(false);
    }
  };

  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        const results = await locationService.searchLocations({
          query: searchQuery.trim(),
          limit: 20,
        });
        setSearchResults(results.locations);
      } catch (err) {
        console.error("Location search failed:", err);
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelect = (id: string, name: string) => {
    onSelectLocation({ id, name });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Select Destination</Text>
              <Text style={styles.subtitle}>
                Discover experiences verified exclusively in your chosen location.
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>

          {/* Search bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={18} color={Colors.textSecondary} style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search 1,000+ global cities & towns..."
              placeholderTextColor={Colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={18} color={Colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          {searching && (
            <View style={styles.loadingBox}>
              <ActivityIndicator color={Colors.primary} size="small" />
              <Text style={styles.loadingText}>Searching global place directory...</Text>
            </View>
          )}

          {/* If search query has results */}
          {searchQuery.trim().length >= 2 ? (
            <FlatList
              data={searchResults}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.list}
              ListEmptyComponent={
                !searching ? (
                  <View style={styles.emptyBox}>
                    <Text style={styles.emptyText}>No places matching "{searchQuery}".</Text>
                  </View>
                ) : undefined
              }
              renderItem={({ item }) => {
                const isSelected = selectedLocation.toLowerCase() === item.name.toLowerCase();
                return (
                  <TouchableOpacity
                    style={[styles.itemRow, isSelected && styles.itemRowSelected]}
                    onPress={() => handleSelect(item._id || item.id, item.name)}
                  >
                    <View style={styles.itemIcon}>
                      <Ionicons name="location-sharp" size={18} color={Colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemName, isSelected && styles.itemNameSelected]}>
                        {item.name}
                      </Text>
                      <Text style={styles.itemCountry}>
                        {item.countryName} {item.latitude && item.longitude ? `• ${item.latitude.toFixed(4)}, ${item.longitude.toFixed(4)}` : ""}
                      </Text>
                    </View>
                    {isSelected && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />}
                  </TouchableOpacity>
                );
              }}
            />
          ) : (
            /* Show curated destinations */
            <FlatList
              data={destinations}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.list}
              ListHeaderComponent={
                <Text style={styles.sectionHeader}>CURATED DESTINATIONS</Text>
              }
              renderItem={({ item }) => {
                const isSelected =
                  selectedLocation.toLowerCase() === item.id.toLowerCase() ||
                  selectedLocation.toLowerCase() === item.name.toLowerCase();

                return (
                  <TouchableOpacity
                    style={[styles.itemRow, isSelected && styles.itemRowSelected]}
                    onPress={() => handleSelect(item.name, item.name)}
                  >
                    <View style={styles.itemIcon}>
                      <Ionicons
                        name={item.isDemo ? "flask-outline" : "business"}
                        size={18}
                        color={item.isDemo ? Colors.warning : Colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Text style={[styles.itemName, isSelected && styles.itemNameSelected]}>
                          {item.name}
                        </Text>
                        {item.isDemo && (
                          <View style={styles.demoPill}>
                            <Text style={styles.demoPillText}>Demo</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.itemCountry}>
                        {item.countryName} • {item.shortDescription}
                      </Text>
                    </View>
                    {isSelected && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />}
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(36, 59, 50, 0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.large,
    borderTopRightRadius: BorderRadius.large,
    maxHeight: "85%",
    minHeight: "55%",
    paddingBottom: Spacing.four,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
    maxWidth: 280,
  },
  closeBtn: {
    padding: Spacing.half,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceElevated,
    marginHorizontal: Spacing.four,
    marginVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
  },
  loadingBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.two,
  },
  loadingText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 8,
  },
  list: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: Spacing.two,
    marginTop: Spacing.one,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
    borderRadius: BorderRadius.medium,
    marginBottom: 6,
    backgroundColor: Colors.surface,
  },
  itemRowSelected: {
    backgroundColor: Colors.backgroundSelected,
    borderColor: Colors.secondary,
    borderWidth: 1,
  },
  itemIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.three,
  },
  itemName: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
  },
  itemNameSelected: {
    color: Colors.primary,
    fontWeight: "700",
  },
  itemCountry: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  demoPill: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  demoPillText: {
    fontSize: 10,
    color: Colors.forestGreen,
    fontWeight: "700",
  },
  emptyBox: {
    paddingVertical: Spacing.four,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
});

export default LocationSelectorModal;

