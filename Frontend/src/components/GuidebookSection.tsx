import Feather from "@expo/vector-icons/Feather";
import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppChip, Skeleton } from "@/components/ui";
import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";
import { guidebookService, type Guidebook } from "@/services/guidebookService";

interface GuidebookSectionProps {
  destinationId?: string;
  placeName?: string;
}

const SECTION_ICONS: Array<React.ComponentProps<typeof Feather>["name"]> = [
  "compass",
  "heart",
  "coffee",
  "shield",
  "map-pin",
];

export function GuidebookSection({ destinationId, placeName }: GuidebookSectionProps) {
  const [guidebook, setGuidebook] = useState<Guidebook | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedIdx, setExpandedIdx] = useState<number>(0);

  useEffect(() => {
    let active = true;
    const cleanPlace = placeName?.split(",")[0]?.trim();
    if (!destinationId && !cleanPlace) {
      setLoading(false);
      return;
    }

    setLoading(true);
    guidebookService
      .getForPlace({
        destinationId: destinationId || undefined,
        place: cleanPlace || undefined,
      })
      .then((list) => {
        if (!active) return;
        setGuidebook(Array.isArray(list) && list.length > 0 ? list[0] : null);
        setExpandedIdx(0);
      })
      .catch(() => {
        if (active) setGuidebook(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [destinationId, placeName]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Skeleton height={22} width="55%" style={{ marginBottom: Spacing.three }} />
        <Skeleton height={110} borderRadius={BorderRadius.card} />
      </View>
    );
  }

  if (!guidebook || !Array.isArray(guidebook.sections) || guidebook.sections.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <View style={styles.iconCircle}>
            <Feather name="book-open" size={16} color={Colors.warmCream} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>POCKET INSIDER GUIDEBOOK</Text>
            <Text style={styles.title}>{guidebook.title}</Text>
          </View>
        </View>
        {guidebook.version ? <AppChip label={`v${guidebook.version}`} /> : null}
      </View>

      {guidebook.author ? (
        <View style={styles.authorRow}>
          <Feather name="award" size={13} color={Colors.forestGreen} />
          <Text style={styles.authorText}>Curated by {guidebook.author}</Text>
        </View>
      ) : null}

      <View style={styles.sectionsList}>
        {guidebook.sections.map((sec, idx) => {
          const isOpen = expandedIdx === idx;
          const iconName = SECTION_ICONS[idx % SECTION_ICONS.length];
          return (
            <View key={sec._id || sec.title || idx} style={styles.accordionCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={sec.title}
                onPress={() => setExpandedIdx(isOpen ? -1 : idx)}
                style={({ pressed }) => [styles.accordionHeader, pressed && styles.pressed]}
              >
                <View style={styles.accordionLeft}>
                  <View style={[styles.stepBadge, isOpen && styles.stepBadgeActive]}>
                    <Feather
                      name={iconName}
                      size={14}
                      color={isOpen ? Colors.warmCream : Colors.forestGreen}
                    />
                  </View>
                  <Text style={styles.sectionTitle} numberOfLines={2}>
                    {sec.title}
                  </Text>
                </View>
                <Feather
                  name={isOpen ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={Colors.textSecondary}
                />
              </Pressable>

              {isOpen ? (
                <View style={styles.accordionBody}>
                  <Text style={styles.sectionContent}>{sec.content}</Text>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.five,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: BorderRadius.card,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: Spacing.three,
  },
  titleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    flex: 1,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.deepForest,
    alignItems: "center",
    justifyContent: "center",
  },
  eyebrow: {
    ...Typography.caption,
    color: Colors.forestGreen,
    fontWeight: "700",
    letterSpacing: 0.7,
  },
  title: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginTop: Spacing.three,
    paddingBottom: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  authorText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  sectionsList: {
    marginTop: Spacing.three,
    gap: Spacing.two,
  },
  accordionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    ...Shadow.light,
  },
  accordionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.three,
    minHeight: 48,
    gap: Spacing.two,
  },
  accordionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    flex: 1,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  stepBadgeActive: {
    backgroundColor: Colors.forestGreen,
  },
  sectionTitle: {
    ...Typography.body,
    fontWeight: "600",
    color: Colors.textPrimary,
    flex: 1,
  },
  accordionBody: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.four,
    paddingTop: Spacing.one,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceMuted,
  },
  sectionContent: {
    ...Typography.body,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  pressed: {
    opacity: 0.85,
  },
});
