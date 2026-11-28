import Feather from "@expo/vector-icons/Feather";
import React, { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { AppChip, Skeleton } from "@/components/ui";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { guidebookService, type Guidebook } from "@/services/guidebookService";
import { guidebookStyles as styles } from "./GuidebookSection.styles";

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
      .getForPlace({ destinationId: destinationId || undefined, place: cleanPlace || undefined })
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
            <Text style={styles.eyebrow}>POCKET TRAVELER GUIDEBOOK</Text>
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
                    <Feather name={iconName} size={14} color={isOpen ? Colors.warmCream : Colors.forestGreen} />
                  </View>
                  <Text style={styles.sectionTitle} numberOfLines={2}>
                    {sec.title}
                  </Text>
                </View>
                <Feather name={isOpen ? "chevron-up" : "chevron-down"} size={18} color={Colors.textSecondary} />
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
