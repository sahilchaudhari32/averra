import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import MapView, { Circle, Marker } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

import { GuidebookSection } from "@/components/GuidebookSection";
import { TouristBottomNav } from "@/components/TouristBottomNav";
import {
  AppChip,
  ErrorState,
  HeaderBar,
  SectionHeader,
  Skeleton,
} from "@/components/ui";
import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";
import { locationService } from "@/services/locationService";

export default function LocationDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const locationId = (params.id as string) || "";

  const [location, setLocation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLocation = useCallback(async () => {
    if (!locationId) {
      setError("Invalid location");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError("");
      const result = await locationService.getLocationById(locationId);
      setLocation(result.location);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load location details.");
    } finally {
      setLoading(false);
    }
  }, [locationId]);

  useEffect(() => {
    loadLocation();
  }, [loadLocation]);

  const lat =
    location?.coordinates?.coordinates?.[1] ??
    location?.latitude ??
    null;
  const lon =
    location?.coordinates?.coordinates?.[0] ??
    location?.longitude ??
    null;
  const hasCoords =
    typeof lat === "number" &&
    typeof lon === "number" &&
    (lat !== 0 || lon !== 0);
  const isApproximate = location?.coordinatesPrivacy === "public_approximate";

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <HeaderBar title="Place Details" onBack={() => router.back()} />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Skeleton height={220} borderRadius={BorderRadius.card} />
          <Skeleton height={28} width="65%" style={{ marginTop: Spacing.four }} />
          <Skeleton height={16} width="45%" style={{ marginTop: Spacing.two }} />
          <Skeleton height={110} borderRadius={BorderRadius.card} style={{ marginTop: Spacing.four }} />
          <Skeleton height={180} borderRadius={BorderRadius.card} style={{ marginTop: Spacing.four }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (error || !location) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <HeaderBar title="Place Details" onBack={() => router.back()} />
        <ErrorState
          title="Unable to load place"
          message={error || "Location not found"}
          onAction={loadLocation}
        />
      </SafeAreaView>
    );
  }

  const heroImageUrl = location.images?.[0]?.url;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <HeaderBar title={location.name} onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {heroImageUrl ? (
          <Image
            source={heroImageUrl}
            style={styles.heroImage}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
        ) : (
          <View style={[styles.heroImage, styles.heroFallback]}>
            <Feather name="map-pin" size={40} color={Colors.warmCream} />
          </View>
        )}

        <View style={styles.badgeRow}>
          {location.category ? <AppChip label={location.category} /> : null}
          {location.verificationStatus === "verified" ? (
            <AppChip label="Verified Place" />
          ) : null}
        </View>

        <Text style={styles.title}>{location.name}</Text>

        <View style={styles.metaRow}>
          <Feather name="map-pin" size={14} color={Colors.forestGreen} />
          <Text style={styles.metaText}>
            {[location.admin1Code, location.countryName].filter(Boolean).join(", ") || "Global"}
          </Text>
        </View>

        {location.bestTimeToVisit ? (
          <View style={styles.metaRow}>
            <Feather name="calendar" size={14} color={Colors.forestGreen} />
            <Text style={styles.metaText}>Best time: {location.bestTimeToVisit}</Text>
          </View>
        ) : null}

        {location.description ? (
          <View style={styles.sectionBlock}>
            <SectionHeader title="Overview" />
            <Text style={styles.description}>{location.description}</Text>
          </View>
        ) : null}

        {/* Pocket Heritage & Traveler Guidebook for this individual place */}
        <GuidebookSection
          destinationId={location.destinationSlug || location.id}
          placeName={location.name}
        />

        {(location.safetyInformation || location.entryFee || location.accessibility) ? (
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Practical Travel Details</Text>
            {location.entryFee ? (
              <View style={styles.infoItem}>
                <Feather name="tag" size={15} color={Colors.forestGreen} />
                <Text style={styles.infoText}>Entry: {location.entryFee}</Text>
              </View>
            ) : null}
            {location.accessibility ? (
              <View style={styles.infoItem}>
                <Feather name="navigation" size={15} color={Colors.forestGreen} />
                <Text style={styles.infoText}>{location.accessibility}</Text>
              </View>
            ) : null}
            {location.safetyInformation ? (
              <View style={styles.infoItem}>
                <Feather name="shield" size={15} color={Colors.warning} />
                <Text style={styles.infoText}>{location.safetyInformation}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {hasCoords ? (
          <View style={styles.sectionBlock}>
            <SectionHeader title="Map Preview" />
            <View style={styles.mapCard}>
              <MapView
                style={styles.map}
                initialRegion={{
                  latitude: lat,
                  longitude: lon,
                  latitudeDelta: isApproximate ? 0.08 : 0.04,
                  longitudeDelta: isApproximate ? 0.08 : 0.04,
                }}
                scrollEnabled={false}
                zoomEnabled={false}
              >
                {isApproximate ? (
                  <Circle
                    center={{ latitude: lat, longitude: lon }}
                    radius={1500}
                    fillColor="rgba(62, 123, 39, 0.22)"
                    strokeColor={Colors.forestGreen}
                    strokeWidth={2}
                  />
                ) : (
                  <Marker coordinate={{ latitude: lat, longitude: lon }} title={location.name} />
                )}
              </MapView>
            </View>
          </View>
        ) : null}
      </ScrollView>

      <TouristBottomNav currentTab="explore" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.four,
    paddingBottom: Spacing.eight,
  },
  heroImage: {
    width: "100%",
    height: 220,
    borderRadius: BorderRadius.card,
    backgroundColor: Colors.surfaceMuted,
  },
  heroFallback: {
    backgroundColor: Colors.deepForest,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
    marginTop: Spacing.four,
  },
  title: {
    ...Typography.h1,
    color: Colors.textPrimary,
    marginTop: Spacing.two,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  metaText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  sectionBlock: {
    marginTop: Spacing.five,
  },
  description: {
    ...Typography.body,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  infoCard: {
    marginTop: Spacing.five,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.card,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.three,
    ...Shadow.light,
  },
  infoTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.two,
  },
  infoText: {
    ...Typography.body,
    color: Colors.textSecondary,
    flex: 1,
  },
  mapCard: {
    borderRadius: BorderRadius.card,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.light,
  },
  map: {
    width: "100%",
    height: 190,
  },
});
