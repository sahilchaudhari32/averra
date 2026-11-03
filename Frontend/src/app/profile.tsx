import { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useAuth, type User } from "@/context/AuthContext";
import { Shadow } from "@/constants/theme";
import { Colors, Spacing } from "@/constants/theme";

export default function ProfileScreen() {
  const { user, logout, refreshUser } = useAuth();
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editHomeCity, setEditHomeCity] = useState("");

  useEffect(() => {
    if (user) {
      setEditName(user.name || "");
      setEditBio(user.bio || "");
      setEditHomeCity(user.homeCity || "");
    }
  }, [user]);

  const handleSave = async () => {
    try {
      await refreshUser();
      setIsEditing(false);
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    (router as any).replace("/login");
  };

  if (!user) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Image
          source={{ uri: user.avatarUrl || "" }}
          style={styles.avatar}
        />
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.role}>
          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
        </Text>
      </View>

      {user.bio && (
        <View style={styles.bioBox}>
          <Text style={styles.bioText}>{user.bio}</Text>
        </View>
      )}

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>0</Text>
          <Text style={styles.statLabel}>Saved</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>0</Text>
          <Text style={styles.statLabel}>Itineraries</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>0</Text>
          <Text style={styles.statLabel}>Bookings</Text>
        </View>
      </View>

      <View style={styles.editSection}>
        {isEditing ? (
          <>
            <Input
              label="Name"
              value={editName}
              onChangeText={setEditName}
            />
            <Input
              label="Bio"
              value={editBio}
              onChangeText={setEditBio}
              multiline
              numberOfLines={3}
            />
            <Input
              label="Home city"
              value={editHomeCity}
              onChangeText={setEditHomeCity}
            />
            <View style={styles.buttonRow}>
              <Button
                title="Save"
                variant="outline"
                onPress={handleSave}
              />
              <Button
                title="Cancel"
                variant="ghost"
                onPress={() => setIsEditing(false)}
              />
            </View>
          </>
        ) : (
          <Button title="Edit profile" onPress={() => setIsEditing(true)} />
        )}
      </View>

      <View style={styles.divider} />

      <Button
        title="Sign out"
        variant="ghost"
        onPress={handleLogout}
        style={styles.logoutButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.four,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.background,
  },
  name: {
    fontSize: 22,
    fontWeight: 700,
    color: Colors.text,
    marginTop: Spacing.three,
  },
  role: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: 600,
    marginTop: Spacing.half,
  },
  bioBox: {
    backgroundColor: Colors.surface,
    borderRadius: Spacing.four,
    padding: Spacing.four,
    marginBottom: Spacing.four,
    width: "100%",
    ...Shadow.light,
  },
  bioText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: Spacing.four,
  },
  stat: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: 700,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.half,
  },
  editSection: {
    width: "100%",
    marginBottom: Spacing.four,
  },
  buttonRow: {
    flexDirection: "row",
    gap: Spacing.three,
    marginTop: Spacing.three,
  },
  divider: {
    width: "100%",
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.four,
  },
  logoutButton: {
    width: "100%",
    marginTop: Spacing.three,
  },
});
