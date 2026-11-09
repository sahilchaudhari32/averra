import { commentService, likeService } from "../services/comment.service.js";

export const commentController = {
  async getComments(req, res, next) {
    try {
      const result = await commentService.getComments({
        postId: req.params.id,
        page: req.query.page,
        limit: req.query.limit,
        parentId: req.query.parentId || null,
      });
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async createComment(req, res, next) {
    try {
      const comment = await commentService.createComment({
        postId: req.params.id,
        authorId: req.user.userId,
        content: req.body.content,
        images: req.body.images || [],
        parentId: req.body.parentId || null,
      });

      return res.status(201).json({
        success: true,
        message: "Comment added successfully",
        data: { comment },
      });
    } catch (error) {
      next(error);
    }
  },

  async updateComment(req, res, next) {
    try {
      const comment = await commentService.updateComment(
        req.params.id,
        req.user.userId,
        req.body.content
      );
      return res.status(200).json({
        success: true,
        message: "Comment updated successfully",
        data: { comment },
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteComment(req, res, next) {
    try {
      await commentService.deleteComment(req.params.id, req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Comment deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  },

  async toggleLike(req, res, next) {
    try {
      const targetType = req.query.targetType || "post";
      const result = await likeService.toggleLike({
        userId: req.user.userId,
        targetType,
        targetId: req.params.id,
      });

      const count = await likeService.getLikeCount({ targetType, targetId: req.params.id });

      return res.status(200).json({
        success: true,
        message: result.liked ? "Liked" : "Unliked",
        data: { liked: result.liked, likeCount: count },
      });
    } catch (error) {
      next(error);
    }
  },
};
