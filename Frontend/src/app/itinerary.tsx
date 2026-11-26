import { useEffect, useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Input } from "@/components/Input";
import { Loading } from "@/components/Loading";
import { TouristBottomNav } from "@/components/TouristBottomNav";
import { itineraryService, type Itinerary } from "@/services/itineraryService";
import { BorderRadius, Colors, Shadow, Spacing } from "@/constants/theme";

export default function ItineraryScreen() {
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCity, setNewCity] = useState("Ahmedabad");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const router = useRouter();

  const loadItineraries = async () => {
    try {
      setLoading(true);
      const data = await itineraryService.list();
      setItineraries(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load itineraries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItineraries();
  }, []);

  const handleCreateItinerary = async () => {
    if (!newName.trim()) {
      setCreateError("Please give your itinerary a name.");
      return;
    }
    setCreateError("");
    setCreating(true);

    try {
      const created = await itineraryService.create({
        name: newName.trim(),
        city: newCity.trim(),
      });
      setItineraries((prev) => [created, ...prev]);
      setNewName("");
      setShowModal(false);
    } catch (err: any) {
      setCreateError(err?.response?.data?.message || "Failed to create itinerary.");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await itineraryService.delete(id);
      setItineraries((prev) => prev.filter((it) => it._id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <SafeAreaView style={styles.screenWrapper} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View>
            <Text style={styles.brandTitle}>AVERRA</Text>
            <Text style={styles.screenTitle}>My Itineraries</Text>
          </View>
          <TouchableOpacity
            style={styles.newBtn}
            onPress={() => setShowModal(true)}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.newBtnText}>New Plan</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : itineraries.length === 0 ? (
          <EmptyState
            title="No Itineraries Yet"
            subtitle="Organize your days in Ahmedabad, Jaipur, Udaipur and create custom travel itineraries."
            actionTitle="+ Create Your First Plan"
            onAction={() => setShowModal(true)}
          />
        ) : (
          itineraries.map((itin) => (
            <View key={itin._id} style={styles.itineraryCard}>
              <View style={styles.cardHeader}>
                <View style={styles.cardHeaderInfo}>
                  <Text style={styles.itineraryName}>{itin.name}</Text>
                  <View style={styles.cityPill}>
                    <Ionicons name="location-outline" size={12} color={Colors.primary} />
                    <Text style={styles.cityText}>{itin.city || "Heritage Tour"}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(itin._id)}
                >
                  <Ionicons name="trash-outline" size={16} color={Colors.error} />
                </TouchableOpacity>
              </View>

              <View style={styles.cardMeta}>
                <Ionicons name="layers-outline" size={14} color={Colors.textSecondary} />
                <Text style={styles.metaCount}>
                  {itin.items?.length || 0} {(itin.items?.length || 0) === 1 ? "experience" : "experiences"} saved in plan
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Modal for creating a new itinerary */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>New Travel Itinerary</Text>
            <Text style={styles.modalSubtitle}>
              Plan your daily adventures and curated stops.
            </Text>

            <Input
              label="Itinerary Name *"
              value={newName}
              onChangeText={setNewName}
              placeholder="e.g. 3 Days in Royal Jaipur"
            />

            <Input
              label="Destination City *"
              value={newCity}
              onChangeText={setNewCity}
              placeholder="e.g. Jaipur, Ahmedabad, Udaipur"
            />

            {createError ? (
              <Text style={styles.modalError}>{createError}</Text>
            ) : null}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelModalBtn}
                onPress={() => {
                  setShowModal(false);
                  setCreateError("");
                }}
              >
                <Text style={styles.cancelModalText}>Cancel</Text>
              </TouchableOpacity>
              <Button
                title="Create Plan"
                onPress={handleCreateItinerary}
                loading={creating}
              />
            </View>
          </View>
        </View>
      </Modal>

      <TouristBottomNav currentTab="saved" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandTitle: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 2,
    color: Colors.primary,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
    marginTop: 2,
  },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.forestGreen,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: BorderRadius.medium,
  },
  newBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: 90,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  itineraryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.light,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.two,
  },
  cardHeaderInfo: {
    flex: 1,
  },
  itineraryName: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.text,
  },
  cityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 4,
  },
  cityText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "600",
  },
  deleteBtn: {
    padding: Spacing.one,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: Spacing.one,
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  metaCount: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.four,
  },
  modalBox: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    padding: Spacing.five,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.primary,
  },
  modalSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
    marginBottom: Spacing.four,
  },
  modalError: {
    fontSize: 12,
    color: Colors.error,
    marginBottom: Spacing.two,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: Spacing.three,
    marginTop: Spacing.three,
  },
  cancelModalBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  cancelModalText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
});
