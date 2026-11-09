import Comment from "../models/comment.model.js";
import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import Like from "../models/like.model.js";

export const commentService = {
  async getComments({ postId, page = 1, limit = 20, parentId = null }) {
    const filter = { postId, status: "published", moderationStatus: "approved" };
    if (parentId === null) {
      filter.parentId = null;
    } else if (parentId) {
      filter.parentId = parentId;
    }

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [comments, total] = await Promise.all([
      Comment.find(filter)
        .populate("authorId", "name username avatarUrl role verificationStatus")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Comment.countDocuments(filter),
    ]);

    return {
      comments,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      page: Number(page),
      limit: Number(limit),
    };
  },

  async createComment({ postId, authorId, content, images = [], parentId = null }) {
    const post = await Post.findById(postId);
    if (!post) {
      const error = new Error("Post not found");
      error.statusCode = 404;
      throw error;
    }

    const comment = await Comment.create({
      postId,
      authorId,
      content,
      images,
      parentId: parentId || null,
    });

    // Update comment count
    await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } });

    return comment;
  },

  async updateComment(commentId, userId, content) {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      const error = new Error("Comment not found");
      error.statusCode = 404;
      throw error;
    }

    if (comment.authorId.toString() !== userId) {
      const error = new Error("Not authorized to edit this comment");
      error.statusCode = 403;
      throw error;
    }

    comment.content = content;
    comment.status = "edited";
    await comment.save();
    return comment;
  },

  async deleteComment(commentId, userId) {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      const error = new Error("Comment not found");
      error.statusCode = 404;
      throw error;
    }

    if (comment.authorId.toString() !== userId) {
      const error = new Error("Not authorized to delete this comment");
      error.statusCode = 403;
      throw error;
    }

    comment.status = "deleted";
    comment.content = "";
    await comment.save();

    await Post.findByIdAndUpdate(comment.postId, { $inc: { commentCount: -1 } });
    return { success: true, message: "Comment deleted" };
  },
};

export const likeService = {
  async toggleLike({ userId, targetType, targetId }) {
    const existingLike = await Like.findOne({ userId, targetType, targetId });

    if (existingLike) {
      await Like.findByIdAndDelete(existingLike._id);
      return { liked: false };
    }

    await Like.create({ userId, targetType, targetId });
    return { liked: true };
  },

  async getLikeCount({ targetType, targetId }) {
    return Like.countDocuments({ targetType, targetId });
  },

  async isLiked({ userId, targetType, targetId }) {
    const like = await Like.findOne({ userId, targetType, targetId });
    return !!like;
  },

  async getUserLikes({ userId, targetType, page = 1, limit = 20 }) {
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
    const [likes, total] = await Promise.all([
      Like.find({ userId, targetType })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Like.countDocuments({ userId, targetType }),
    ]);
    return { likes, total };
  },
};
