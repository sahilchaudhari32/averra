import {
  StyleSheet,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Colors, BorderRadius, Spacing, Shadow } from "@/constants/theme";
import { Chip } from "./Chip";
import { DemoBadge } from "./DemoBadge";

interface ExperienceCardProps {
  id: string;
  title: string;
  category: string;
  price: number;
  currency: string;
  priceUnit?: string;
  durationMinutes: number;
  neighbourhood?: string;
  city: string;
  image: string;
  hostName?: string;
  ratingAverage?: number;
  ratingCount?: number;
  isDemo?: boolean;
  onPress: (id: string) => void;
}

export function ExperienceCard({
  id,
  title,
  category,
  price,
  currency,
  priceUnit = "per person",
  durationMinutes,
  neighbourhood,
  city,
  image,
  hostName,
  ratingAverage,
  ratingCount,
  isDemo,
  onPress,
}: ExperienceCardProps) {
  const durationHours = Math.round((durationMinutes / 60) * 10) / 10;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.88}
        onPress={() => onPress(id)}
      >
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: image || "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800" }}
            style={styles.image}
            resizeMode="cover"
          />
          {isDemo && (
            <View style={styles.demoBadgePos}>
              <DemoBadge />
            </View>
          )}
        </View>

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Chip label={category.replace("-", " ")} />
            {ratingCount && ratingCount > 0 ? (
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={13} color="#D99A37" />
                <Text style={styles.ratingText}>
                  {ratingAverage?.toFixed(1)}{" "}
                  <Text style={styles.ratingCount}>({ratingCount})</Text>
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={13} color={Colors.textSecondary} />
              <Text style={styles.metaText} numberOfLines={1}>
                {neighbourhood ? `${neighbourhood}, ` : ""}{city}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={13} color={Colors.textSecondary} />
              <Text style={styles.metaText}>{durationHours} hrs</Text>
            </View>
          </View>

          <View style={styles.priceRow}>
            <View>
              <Text style={styles.price}>
                {currency} {price}
                <Text style={styles.priceUnit}> / {priceUnit.replace("per ", "")}</Text>
              </Text>
            </View>
            {hostName && (
              <Text style={styles.host} numberOfLines={1}>
                Guided by <Text style={styles.hostBold}>{hostName}</Text>
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.four,
    width: "100%",
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.light,
  },
  imageWrapper: {
    position: "relative",
    width: "100%",
    height: 190,
  },
  image: {
    width: "100%",
    height: "100%",
    backgroundColor: Colors.surfaceElevated,
  },
  demoBadgePos: {
    position: "absolute",
    top: Spacing.two,
    right: Spacing.two,
  },
  content: {
    padding: Spacing.three,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.two,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.text,
  },
  ratingCount: {
    fontSize: 11,
    fontWeight: "400",
    color: Colors.textSecondary,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    lineHeight: 22,
    marginBottom: Spacing.two,
  },
  metaRow: {
    flexDirection: "row",
    gap: Spacing.three,
    marginBottom: Spacing.three,
    alignItems: "center",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: Spacing.two,
  },
  price: {
    fontSize: 16,
    fontWeight: "800",
    color: Colors.primary,
  },
  priceUnit: {
    fontSize: 12,
    fontWeight: "400",
    color: Colors.textSecondary,
  },
  host: {
    fontSize: 12,
    color: Colors.textSecondary,
    maxWidth: 160,
  },
  hostBold: {
    color: Colors.text,
    fontWeight: "600",
  },
});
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
