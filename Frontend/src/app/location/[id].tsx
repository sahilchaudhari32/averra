import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "@/context/AuthContext";
import { locationService } from "@/services/locationService";
import { Colors, Spacing, BorderRadius, Shadow } from "@/constants/theme";

export default function LocationDetailScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const route = (router as any).getCurrentRoute?.() || {};
  const locationId = route.params?.id;
  const [location, setLocation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadLocation();
  }, [locationId]);

  const loadLocation = async () => {
    try {
      const result = await locationService.getLocationById(locationId);
      setLocation(result.location);
    } catch (err) {
      console.error("Failed to load location:", err);
      Alert.alert("Error", "Failed to load location details.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSave = async () => {
    try {
      setSaved(!saved);
    } catch (err) {
      Alert.alert("Error", "Failed to save location.");
      setSaved(saved);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!location) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Location not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header Image */}
        {location.images && location.images.length > 0 ? (
          <View style={styles.heroImage}>
            <Image
              source={{ uri: location.images[0].url }}
              style={styles.heroImageItem}
            />
          </View>
        ) : (
          <View style={styles.heroImagePlaceholder}>
            <Ionicons name="location-outline" size={48} color={Colors.textSecondary} />
          </View>
        )}

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Text style={styles.locationName}>{location.name}</Text>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={toggleSave}
            >
              <Ionicons name={saved ? "bookmark" : "bookmark-outline"} size={24} color={saved ? Colors.forestGreen : Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.locationMeta}>
            <Text style={styles.metaItem}>
              <Ionicons name="location-outline" size={14} color={Colors.textSecondary} />
              {location.countryName}
            </Text>
            {location.category && (
              <Text style={styles.metaItem}>
                <Ionicons name="pricetag-outline" size={14} color={Colors.textSecondary} />
                {location.category}
              </Text>
            )}
            {location.bestTimeToVisit && (
              <Text style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={14} color={Colors.textSecondary} />
                Best time: {location.bestTimeToVisit}
              </Text>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.descriptionText}>
              {location.description || "No description available."}
            </Text>
          </View>

          {location.travelInfo || location.safetyInformation ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Travel Information</Text>
              {location.safetyInformation && (
                <View style={styles.infoCard}>
                  <Ionicons name="shield-outline" size={18} color={Colors.warning} />
                  <Text style={styles.infoTitle}>Safety Information</Text>
                  <Text style={styles.infoText}>{location.safetyInformation}</Text>
                </View>
              )}
              {location.bestTimeToVisit && (
                <View style={styles.infoCard}>
                  <Ionicons name="sunny-outline" size={18} color={Colors.accent} />
                  <Text style={styles.infoTitle}>Best Time to Visit</Text>
                  <Text style={styles.infoText}>{location.bestTimeToVisit}</Text>
                </View>
              )}
              {location.entryFee && (
                <View style={styles.infoCard}>
                  <Ionicons name="cash-outline" size={18} color={Colors.primary} />
                  <Text style={styles.infoTitle}>Entry Fee</Text>
                  <Text style={styles.infoText}>{location.entryFee}</Text>
                </View>
              )}
              {location.accessibility && (
                <View style={styles.infoCard}>
                  <Ionicons name="accessibility-outline" size={18} color={Colors.forestGreen} />
                  <Text style={styles.infoTitle}>Accessibility</Text>
                  <Text style={styles.infoText}>{location.accessibility}</Text>
                </View>
              )}
            </View>
          ) : null}

          {location.coordinates && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Location on Map</Text>
              <TouchableOpacity
                style={styles.mapPreview}
              >
                <Ionicons name="map-outline" size={32} color={Colors.textSecondary} />
                <Text style={styles.mapText}>View on Map</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.verificationBadge}>
            {location.verificationStatus === "verified" && (
              <View style={styles.verifiedRow}>
                <Ionicons name="checkmark-circle" size={16} color={Colors.forestGreen} />
                <Text style={styles.verifiedText}>Verified Location</Text>
              </View>
            )}
            {location.isUserSubmitted && (
              <Text style={styles.submittedText}>
                Community-submitted discovery
              </Text>
            )}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/discover")}
        >
          <Ionicons name="compass-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Explore</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/map")}
        >
          <Ionicons name="map-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Map</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/profile")}
        >
          <Ionicons name="person-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Profile</Text>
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
  scrollView: {
    flex: 1,
  },
  heroImage: {
    width: "100%",
    height: 240,
    overflow: "hidden",
  },
  heroImageItem: {
    width: "100%",
    height: "100%",
  },
  heroImagePlaceholder: {
    width: "100%",
    height: 240,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: Spacing.four,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.three,
  },
  locationName: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  saveButton: {
    padding: Spacing.one,
  },
  locationMeta: {
    gap: Spacing.one,
    marginBottom: Spacing.four,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  section: {
    marginBottom: Spacing.four,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Spacing.two,
  },
  descriptionText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    padding: Spacing.three,
    marginBottom: Spacing.two,
    ...Shadow.light,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Spacing.one,
  },
  infoText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    flex: 1,
  },
  mapPreview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    padding: Spacing.four,
    marginBottom: Spacing.four,
  },
  mapText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.primary,
  },
  verificationBadge: {
    marginTop: Spacing.three,
  },
  verifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.forestGreen,
  },
  submittedText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontStyle: "italic",
    marginTop: Spacing.one,
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: Spacing.two,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 30,
  },
  navItem: {
    alignItems: "center",
    gap: Spacing.one,
    padding: Spacing.two,
  },
  navLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  errorText: {
    fontSize: 16,
    color: Colors.textPrimary,
    marginTop: Spacing.three,
  },
});
