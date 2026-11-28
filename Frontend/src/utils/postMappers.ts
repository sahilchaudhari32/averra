import type { PostCardData } from "@/components/ui";
import type { Post } from "@/services/postService";

export function mapPostToCard(
  post: Post,
  likedIds: Record<string, boolean>,
  savedIds: Record<string, boolean>
): PostCardData {
  const authorObj = typeof post.authorId === "object" ? post.authorId : post.author;
  return {
    id: post._id,
    title: post.title,
    location: post.locationName || post.destinationName || post.countryName || "Unknown location",
    imageUrl: post.images?.[0]?.url || post.images?.[0]?.thumbnailUrl,
    rating: typeof post.ratingAverage === "number" && post.ratingAverage > 0 ? post.ratingAverage : undefined,
    provider: authorObj ? { name: authorObj.name || "Explorer", avatarUrl: authorObj.avatarUrl } : undefined,
    isHiddenGem: Boolean(post.isHiddenGem),
    liked: Boolean(likedIds[post._id]),
    saved: Boolean(savedIds[post._id]),
  };
}
