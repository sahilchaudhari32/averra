import {
  StyleSheet,
  Image,
  Text,
  TouchableOpacity,
  View,
  type ViewStyle,
} from "react-native";

import { Colors, BorderRadius, Spacing, Shadow } from "@/constants/theme";
import { Chip } from "./Chip";

interface ExperienceCardProps {
  id: string;
  title: string;
  category: string;
  price: number;
  currency: string;
  durationMinutes: number;
  neighbourhood: string;
  city: string;
  image: string;
  hostName?: string;
  onPress: (id: string) => void;
}

export function ExperienceCard({
  id,
  title,
  category,
  price,
  currency,
  durationMinutes,
  neighbourhood,
  city,
  image,
  hostName,
  onPress,
}: ExperienceCardProps) {
  return (
    <View style={[styles.container, { width: "100%" }]}>
      <TouchableOpacity style={styles.card} onPress={() => onPress(id)}>
        <Image
          source={{ uri: image }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.content}>
          <Chip label={category} />
          <Text style={styles.title}>{title}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>
              {neighbourhood}, {city}
            </Text>
            <Text style={styles.meta}>
              {Math.round(durationMinutes / 60)} hrs
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>
              {currency} {price}
            </Text>
            {hostName && <Text style={styles.host}>by {hostName}</Text>}
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.four,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    overflow: "hidden",
    ...Shadow.medium,
  },
  image: {
    width: "100%",
    height: 200,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.three,
  },
  title: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.text,
    marginBottom: Spacing.two,
  },
  metaRow: {
    flexDirection: "row",
    gap: Spacing.three,
    marginBottom: Spacing.three,
  },
  meta: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.primary,
  },
  host: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: "italic",
  },
});
