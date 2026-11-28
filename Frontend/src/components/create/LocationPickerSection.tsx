import Feather from "@expo/vector-icons/Feather";
import React from "react";
import { Pressable, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";

import { AppButton, AppInput } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { Location as AverraLocation } from "@/services/locationService";
import { createStyles as styles } from "@/styles/create.styles";

interface LocationPickerSectionProps {
  locationName: string;
  locationResults: AverraLocation[];
  coords: { latitude: number; longitude: number } | null;
  showMapPicker: boolean;
  onChangeLocation: (text: string) => void;
  onSelectLocationResult: (loc: AverraLocation) => void;
  onUseCurrentLocation: () => void;
  onToggleMap: () => void;
  onChangeCoords: (coords: { latitude: number; longitude: number }) => void;
}

export function LocationPickerSection({
  locationName, locationResults, coords, showMapPicker,
  onChangeLocation, onSelectLocationResult, onUseCurrentLocation, onToggleMap, onChangeCoords,
}: LocationPickerSectionProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Location</Text>
      <AppInput label="Place or city" placeholder="Search or enter location name" value={locationName} onChangeText={onChangeLocation} />
      {locationResults.length > 0 ? (
        <View style={styles.locResults}>
          {locationResults.map((loc) => (
            <Pressable key={loc._id || loc.id} onPress={() => onSelectLocationResult(loc)} style={styles.locResultRow}>
              <Feather name="map-pin" size={14} color={Colors.forestGreen} />
              <Text style={styles.locResultText}>{loc.name}, {loc.countryName}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={styles.photoActionRow}>
        <View style={{ flex: 1 }}>
          <AppButton label="Use current location" variant="secondary" size="small" onPress={onUseCurrentLocation} />
        </View>
        <View style={{ flex: 1 }}>
          <AppButton label={showMapPicker ? "Hide map" : "Pick on map"} variant="secondary" size="small" onPress={onToggleMap} />
        </View>
      </View>

      {showMapPicker && coords ? (
        <View style={styles.mapWrap}>
          <MapView
            style={styles.map}
            initialRegion={{ latitude: coords.latitude, longitude: coords.longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
          >
            <Marker draggable coordinate={coords} onDragEnd={(e) => onChangeCoords(e.nativeEvent.coordinate)} />
          </MapView>
          <Text style={styles.mapHint}>Drag the pin to fine-tune coordinates.</Text>
        </View>
      ) : null}
    </View>
  );
}
