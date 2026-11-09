import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  Alert,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "@/context/AuthContext";
import { postService } from "@/services/postService";
import { commentService } from "@/services/commentService";
import { Colors, Spacing, BorderRadius, Shadow } from "@/constants/theme";

export default function PostDetailScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const postId = (router as any).getCurrentRoute()?.params?.id;
  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    loadPost();
    loadComments();
  }, [postId]);

  const loadPost = async () => {
    try {
      const result = await postService.getPostById(postId);
      setPost(result.post);
      // Check if liked
    } catch (err) {
      console.error("Failed to load post:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const result = await commentService.getComments({ postId, page: 1, limit: 20 });
      setComments(result.comments);
    } catch (err) {
      console.error("Failed to load comments:", err);
    }
  };

  const toggleLike = async () => {
    try {
      const result = await postService.toggleLike(postId);
      setLiked(result.liked);
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  const addComment = async () => {
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      await commentService.createComment({ postId, content: commentText.trim() });
      setCommentText("");
      await loadComments();
    } catch (err) {
      Alert.alert("Error", "Failed to add comment.");
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Post not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Post Header */}
        <View style={styles.postHeader}>
          <View style={styles.authorRow}>
            <View style={styles.authorAvatar}>
              {post.author?.avatarUrl ? (
                <Image source={{ uri: post.author.avatarUrl }} style={styles.avatarImg} />
              ) : (
                <Ionicons name="person" size={28} color={Colors.primary} />
              )}
            </View>
            <View style={styles.authorInfo}>
              <Text style={styles.authorName}>{post.author?.name || "Unknown"}</Text>
              <Text style={styles.authorMeta}>{post.author?.role}</Text>
            </View>
          </View>
          <View style={styles.postActions}>
            <TouchableOpacity
              style={[styles.actionButton, liked && styles.actionButtonActive]}
              onPress={toggleLike}
            >
              <Ionicons name={liked ? "heart" : "heart-outline"} size={24} color={liked ? Colors.error : Colors.textSecondary} />
              <Text style={[styles.actionLabel, liked && styles.actionLabelActive]}>
                {post.likeCount}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="send-outline" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="bookmark-outline" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Post Content */}
        <View style={styles.postContent}>
          <Text style={styles.postTitle}>{post.title}</Text>
          {post.caption && (
            <Text style={styles.postCaption}>{post.caption}</Text>
          )}
          {post.destinationName && (
            <Text style={styles.postLocation}>📍 {post.destinationName}</Text>
          )}
        </View>

        {/* Post Images */}
        {post.images && post.images.length > 0 && (
          <View style={styles.imagesSection}>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={post.images}
              renderItem={({ item }) => (
                <View style={styles.postImageItem}>
                  <Image
                    source={{ uri: item.url }}
                    style={styles.postImage}
                  />
                </View>
              )}
              keyExtractor={(item, index) => index.toString()}
            />
          </View>
        )}

        {/* Comments Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Comments ({comments.length})</Text>
          </View>
          {comments.length === 0 ? (
            <View style={styles.emptyComments}>
              <Text style={styles.emptyText}>No comments yet. Be the first to comment!</Text>
            </View>
          ) : (
            comments.map((comment) => (
              <View key={comment._id} style={styles.commentItem}>
                <View style={styles.commentAuthor}>
                  <Text style={styles.commentAuthorName}>{comment.author?.name || "Anonymous"}</Text>
                  <Text style={styles.commentTime}>{new Date(comment.createdAt).toLocaleDateString()}</Text>
                </View>
                <Text style={styles.commentContent}>{comment.content}</Text>
              </View>
            ))
          )}

          <View style={styles.commentInputContainer}>
            <TextInput
              style={styles.commentInput}
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Add a comment..."
              multiline
              numberOfLines={3}
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={addComment}
              disabled={submittingComment}
            >
              <Text style={styles.sendButtonText}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>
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
          onPress={() => router.push("/notifications")}
        >
          <Ionicons name="notifications-outline" size={26} color={Colors.primary} />
          <Text style={[styles.navLabel, styles.navLabelActive]}>Notifications</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/profile")}
        >
          <Ionicons name="person-outline" size={26} color={Colors.textSecondary} />
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  postHeader: {
    backgroundColor: Colors.surface,
    padding: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.three,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.three,
  },
  avatarImg: {
    width: "100%",
    height: "100%",
    borderRadius: 20,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  authorMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  postActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: Spacing.three,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    padding: Spacing.one,
  },
  actionButtonActive: {
    // Active state
  },
  actionLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  actionLabelActive: {
    color: Colors.error,
  },
  postContent: {
    padding: Spacing.four,
  },
  postTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: Spacing.two,
  },
  postCaption: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.three,
  },
  postLocation: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.forestGreen,
    marginBottom: Spacing.four,
  },
  imagesSection: {
    marginBottom: Spacing.four,
  },
  postImageItem: {
    width: 140,
    height: 140,
    marginRight: Spacing.two,
    borderRadius: BorderRadius.medium,
    overflow: "hidden",
  },
  postImage: {
    width: "100%",
    height: "100%",
  },
  section: {
    paddingHorizontal: Spacing.four,
    marginBottom: Spacing.four,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.three,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  emptyComments: {
    alignItems: "center",
    paddingVertical: Spacing.four,
    color: Colors.textSecondary,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  commentItem: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    padding: Spacing.three,
    marginBottom: Spacing.two,
    ...Shadow.light,
  },
  commentAuthor: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.one,
  },
  commentAuthorName: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  commentTime: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  commentContent: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  commentInputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  commentInput: {
    flex: 1,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    color: Colors.textPrimary,
    textAlignVertical: "top",
    minHeight: 48,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: BorderRadius.round,
  },
  sendButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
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
  errorText: {
    fontSize: 16,
    color: Colors.textPrimary,
    marginTop: Spacing.three,
  },
});
