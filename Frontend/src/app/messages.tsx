import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  TextInput,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "@/context/AuthContext";
import { conversationService } from "@/services/conversationService";
import { Colors, Spacing, BorderRadius, Shadow } from "@/constants/theme";

export default function MessagesScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const result = await conversationService.getConversations({
        page: 1,
        limit: 50,
      });
      setConversations(result.conversations);
    } catch (err) {
      console.error("Failed to load conversations:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredConversations = conversations.filter((conv) => {
    if (!searchQuery.trim()) return true;
    return conv.participants?.some((p: any) =>
      p.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const startNewConversation = () => {
    (router as any).push("/messages/new");
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Messages</Text>
        <TouchableOpacity
          style={styles.newButton}
          onPress={startNewConversation}
        >
          <Ionicons name="person-add-outline" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={20} color={Colors.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search conversations..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {filteredConversations.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubbles-outline" size={64} color={Colors.textSecondary} />
            <Text style={styles.emptyTitle}>No conversations yet</Text>
            <Text style={styles.emptySub}>
              Start a conversation with other travellers and local insiders.
            </Text>
          </View>
        ) : (
          filteredConversations.map((conv) => (
            <TouchableOpacity
              key={conv._id}
              style={styles.conversationItem}
              onPress={() => (router as any).push(`/messages/${conv._id}`)}
            >
              <View style={styles.convAvatar}>
                {conv.avatar ? (
                  <ImageSource uri={conv.avatar} />
                ) : (
                  <View style={styles.convAvatarPlaceholder}>
                    <Ionicons name="people" size={28} color={Colors.textSecondary} />
                  </View>
                )}
              </View>
              <View style={styles.convInfo}>
                <Text style={styles.convTitle}>
                  {conv.name || conv.participants?.map((p: any) => p.name).join(", ") || "Conversation"}
                </Text>
                <Text style={styles.convLastMessage}>{conv.lastMessage || "No messages yet"}</Text>
              </View>
              <View style={styles.convMeta}>
                {conv.lastMessageAt && (
                  <Text style={styles.convTime}>
                    {new Date(conv.lastMessageAt).toLocaleDateString()}
                  </Text>
                )}
                {conv.unreadCount && Object.values(conv.unreadCount).some((c: any) => c > 0) && (
                  <View style={styles.unreadBadge} />
                )}
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/discover")}
        >
          <Ionicons name="compass-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Explore</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/create")}
        >
          <Ionicons name="add-circle-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Create</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navItem, styles.navItemActive]}
          onPress={() => (router as any).push("/messages")}
        >
          <Ionicons name="mail-outline" size={26} color={Colors.primary} />
          <Text style={[styles.navLabel, styles.navLabelActive]}>Messages</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => (router as any).push("/profile")}
        >
          <Ionicons name="person-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Placeholder for image source
const ImageSource = ({ uri }: { uri?: string }) => {
  return (
    <Image
      source={{ uri }}
      style={styles.convAvatarImage}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: Spacing.four,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  newButton: {
    padding: Spacing.one,
  },
  contentContainer: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
  },
  searchContainer: {
    marginBottom: Spacing.three,
  },
  searchBar: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.large,
    overflow: "hidden",
    ...Shadow.medium,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.eight,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginTop: Spacing.three,
    marginBottom: Spacing.one,
  },
  emptySub: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: Spacing.six,
  },
  conversationItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.large,
    padding: Spacing.three,
    marginBottom: Spacing.two,
    ...Shadow.light,
  },
  convAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.three,
  },
  convAvatarPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  convAvatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 26,
  },
  convInfo: {
    flex: 1,
  },
  convTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Spacing.one,
  },
  convLastMessage: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  convMeta: {
    gap: Spacing.one,
  },
  convTime: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  unreadBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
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
  navItemActive: {
  },
  navLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  navLabelActive: {
    color: Colors.primary,
  },
});
