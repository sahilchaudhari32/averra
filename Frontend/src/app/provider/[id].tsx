import { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import api from "@/services/api";
import { Loading } from "@/components/Loading";
import { ErrorMessage } from "@/components/ErrorMessage";
import { ExperienceCard } from "@/components/ExperienceCard";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function ProviderProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const providerId = (params.id as string) || "";

  const [provider, setProvider] = useState<any>(null);
  const [experiences, setExperiences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (providerId) {
      loadProviderProfile();
    }
  }, [providerId]);

  const loadProviderProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/providers/${providerId}`);
      setProvider(res.data.data.provider);
      setExperiences(res.data.data.experiences || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load insider profile.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  if (!provider) return null;

  return (
    <View style={styles.screenWrapper}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Local Insider Profile</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            {provider.avatarUrl ? (
              <Image source={{ uri: provider.avatarUrl }} style={styles.avatarImg} />
            ) : (
              <Ionicons name="person" size={40} color={Colors.primary} />
            )}
          </View>

          <Text style={styles.name}>{provider.name}</Text>

          <View style={styles.metaRow}>
            {provider.homeCity ? (
              <View style={styles.metaPill}>
                <Ionicons name="location-outline" size={12} color={Colors.primary} />
                <Text style={styles.metaPillText}>{provider.homeCity}</Text>
              </View>
            ) : null}

            {provider.verificationStatus === "verified" ? (
              <View style={styles.verifiedPill}>
                <Ionicons name="checkmark-circle" size={12} color={Colors.success} />
                <Text style={styles.verifiedText}>Verified Insider</Text>
              </View>
            ) : null}
          </View>

          {provider.providerType ? (
            <Text style={styles.providerType}>{provider.providerType}</Text>
          ) : null}

          {provider.bio ? (
            <Text style={styles.bio}>{provider.bio}</Text>
          ) : null}

          {/* Languages & Areas */}
          {provider.languages && provider.languages.length > 0 && (
            <View style={styles.infoRow}>
              <Ionicons name="language-outline" size={15} color={Colors.textSecondary} />
              <Text style={styles.infoText}>
                Speaks: {provider.languages.join(", ")}
              </Text>
            </View>
          )}

          {/* Contact Details (only if consent granted) */}
          {provider.phonePublic || provider.emailPublic || provider.website ? (
            <View style={styles.contactBox}>
              <Text style={styles.contactTitle}>Verified Contact Channels</Text>
              {provider.phonePublic ? (
                <View style={styles.contactItem}>
                  <Ionicons name="call-outline" size={14} color={Colors.primary} />
                  <Text style={styles.contactText}>{provider.phonePublic}</Text>
                </View>
              ) : null}
              {provider.emailPublic ? (
                <View style={styles.contactItem}>
                  <Ionicons name="mail-outline" size={14} color={Colors.primary} />
                  <Text style={styles.contactText}>{provider.emailPublic}</Text>
                </View>
              ) : null}
              {provider.website ? (
                <View style={styles.contactItem}>
                  <Ionicons name="globe-outline" size={14} color={Colors.primary} />
                  <Text style={styles.contactText}>{provider.website}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>

        {/* Listings by this insider */}
        <View style={styles.listingsSection}>
          <Text style={styles.listingsHeading}>
            Experiences by {provider.name} ({experiences.length})
          </Text>

          {experiences.length === 0 ? (
            <Text style={styles.emptyListingsText}>
              No active listings available from this insider at the moment.
            </Text>
          ) : (
            experiences.map((exp) => (
              <View key={exp._id} style={styles.cardContainer}>
                <ExperienceCard
                  id={exp._id}
                  title={exp.title}
                  category={exp.category}
                  price={exp.price}
                  currency={exp.currency}
                  priceUnit={exp.priceUnit}
                  durationMinutes={exp.durationMinutes}
                  neighbourhood={exp.neighbourhood}
                  city={exp.city}
                  image={exp.media?.[0]?.url || exp.images?.[0] || ""}
                  hostName={provider.name}
                  ratingAverage={exp.ratingAverage}
                  ratingCount={exp.ratingCount}
                  isDemo={exp.isDemo}
                  onPress={(id) => (router as any).push(`/experience/${id}`)}
                />
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingTop: 48,
    paddingBottom: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    padding: Spacing.one,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
    maxWidth: 580,
    width: "100%",
    alignSelf: "center",
  },
  profileCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.four,
    borderRadius: BorderRadius.large,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.four,
    ...Shadow.light,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatarImg: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
  },
  metaPillText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  verifiedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.forestGreen,
  },
  providerType: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.forestGreen,
    marginTop: Spacing.one,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  bio: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 21,
    textAlign: "center",
    marginTop: Spacing.three,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    marginTop: Spacing.three,
  },
  infoText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  contactBox: {
    width: "100%",
    backgroundColor: Colors.surfaceMuted,
    padding: Spacing.three,
    borderRadius: BorderRadius.medium,
    marginTop: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  contactTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: Spacing.two,
    textTransform: "uppercase",
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginBottom: 4,
  },
  contactText: {
    fontSize: 13,
    color: Colors.text,
  },
  listingsSection: {
    marginTop: Spacing.two,
  },
  listingsHeading: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: Spacing.three,
  },
  emptyListingsText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: "italic",
  },
  cardContainer: {
    marginBottom: Spacing.three,
  },
});

