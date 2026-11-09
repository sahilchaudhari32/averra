import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  Alert,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import MapView, { Marker, Callout } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "@/context/AuthContext";
import { locationService, type Location as AverraLocation } from "@/services/locationService";
import { Colors, Spacing, BorderRadius, Shadow } from "@/constants/theme";

export default function MapScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [region, setRegion] = useState({
    latitude: 23.0225,
    longitude: 72.5714,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const [locations, setLocations] = useState<AverraLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<AverraLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showLocationModal, setShowLocationModal] = useState(false);

  useEffect(() => {
    loadMapData();
  }, []);

  const loadMapData = async () => {
    setLoading(true);
    try {
      try {
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setRegion({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      } catch {
        // Use default region
      }

      const result = await locationService.getLocations({
        limit: 100,
        verificationStatus: "published",
      });
      setLocations(result.locations);
    } catch (err) {
      console.error("Failed to load map data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const result = await locationService.searchLocations({
        query: searchQuery,
        limit: 20,
      });
      setLocations(result.locations);

      if (result.locations.length > 0) {
        const first = result.locations[0];
        if (first.latitude && first.longitude) {
          setRegion({
            latitude: first.latitude,
            longitude: first.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          });
        }
      }
    } catch (err) {
      console.error("Search failed:", err);
    }
  };

  const onLocationPress = (loc: AverraLocation) => {
    setSelectedLocation(loc);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={StyleSheet.absoluteFill}
        initialRegion={region}
        showsUserLocation={true}
        followsUserLocation={false}
        showsMyLocationButton={true}
        showsCompass={true}
        loadingEnabled={true}
      >
        {locations.map((loc: AverraLocation) => (
          <Marker
            key={loc._id || loc.id}
            coordinate={{
              latitude: loc.latitude || 0,
              longitude: loc.longitude || 0,
            }}
            title={loc.name}
            description={loc.category}
            onPress={() => onLocationPress(loc)}
            image={require("../../assets/images/icon.png")}
          >
            {selectedLocation?._id === loc._id || selectedLocation?.id === loc.id ? (
              <Callout style={styles.callout}>
                <Text style={styles.calloutTitle}>{loc.name}</Text>
                <Text style={styles.calloutCategory}>{loc.category}</Text>
                <TouchableOpacity
                  style={styles.calloutButton}
                  onPress={() => (router as any).push(`/location/${loc._id || loc.id}`)}
                >
                  <Text style={styles.calloutButtonText}>View Details</Text>
                </TouchableOpacity>
              </Callout>
            ) : null}
          </Marker>
        ))}
      </MapView>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search destinations, hidden gems..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity
            style={styles.searchButton}
            onPress={handleSearch}
          >
            <Ionicons name="locate-outline" size={20} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => (router as any).push("/create-hidden-gem")}
        >
          <Ionicons name="add-circle-outline" size={24} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Add Hidden Gem</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.myLocationButton]}
          onPress={async () => {
            try {
              const loc = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
              });
              setRegion({
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
              });
            } catch {
              Alert.alert("Error", "Unable to get current location");
            }
          }}
        >
          <Ionicons name="navigate-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/discover")}
        >
          <Ionicons name="compass-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Explore</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navItem, styles.navItemActive]}
          onPress={() => (router as any).push("/map")}
        >
          <Ionicons name="map-outline" size={26} color={Colors.primary} />
          <Text style={[styles.navLabel, styles.navLabelActive]}>Map</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/create")}
        >
          <Ionicons name="add-circle-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Create</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surface,
  },
  searchContainer: {
    position: "absolute",
    top: Spacing.four,
    left: Spacing.four,
    right: Spacing.four,
    zIndex: 100,
  },
  searchBar: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.large,
    overflow: "hidden",
    ...Shadow.medium,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  searchButton: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    backgroundColor: Colors.primary,
  },
  actionContainer: {
    position: "absolute",
    bottom: Spacing.six,
    left: Spacing.four,
    right: Spacing.four,
    gap: Spacing.three,
    zIndex: 100,
    flexDirection: "row",
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.large,
    paddingVertical: Spacing.three,
    gap: Spacing.two,
    ...Shadow.medium,
  },
  myLocationButton: {
    width: 56,
    justifyContent: "center",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },
  callout: {
    width: 200,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.medium,
    padding: Spacing.three,
    ...Shadow.medium,
  },
  calloutTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Spacing.one,
  },
  calloutCategory: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.three,
  },
  calloutButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: BorderRadius.small,
    alignSelf: "flex-start",
  },
  calloutButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: Spacing.two,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: Platform.OS === "ios" ? Spacing.four : Spacing.one,
  },
  navItem: {
    alignItems: "center",
    gap: Spacing.one,
    padding: Spacing.two,
  },
  navItemActive: {
  },
  navLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  navLabelActive: {
    color: Colors.primary,
  },
});
