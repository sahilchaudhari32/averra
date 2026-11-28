import Like from "../models/like.model.js";
import Post from "../models/post.model.js";

export const likeService = {
  async toggleLike({ userId, targetType = "post", targetId }) {
    const existing = await Like.findOne({ userId, targetType, targetId });

    if (existing) {
      await Like.deleteOne({ _id: existing._id });
      if (targetType === "post") {
        await Post.findByIdAndUpdate(targetId, { $inc: { likesCount: -1 } });
      }
      return { liked: false };
    }

    await Like.create({ userId, targetType, targetId });
    if (targetType === "post") {
      await Post.findByIdAndUpdate(targetId, { $inc: { likesCount: 1 } });
    }
    return { liked: true };
  },

  async getLikeCount({ targetType = "post", targetId }) {
    return Like.countDocuments({ targetType, targetId });
  },

  async isLiked({ userId, targetType = "post", targetId }) {
    if (!userId) return false;
    const existing = await Like.findOne({ userId, targetType, targetId });
    return Boolean(existing);
  },
};
