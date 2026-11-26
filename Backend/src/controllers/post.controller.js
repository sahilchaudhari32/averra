import { postService } from "../services/post.service.js";
import { likeService } from "../services/comment.service.js";

export const postController = {
  async createPost(req, res, next) {
    try {
      const post = await postService.createPost({
        authorId: req.user.userId,
        ...req.body,
      });

      return res.status(201).json({
        success: true,
        message: "Post created successfully",
        data: { post },
      });
    } catch (error) {
      next(error);
    }
  },

  async getPosts(req, res, next) {
    try {
      const result = await postService.getPosts(req.query);
      return res.status(200).json({
        success: true,
        message: "Posts retrieved successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async getPostById(req, res, next) {
    try {
      const post = await postService.getPostById(
        req.params.id,
        req.user ? req.user.userId : null
      );
      return res.status(200).json({
        success: true,
        data: { post },
      });
    } catch (error) {
      next(error);
    }
  },

  async updatePost(req, res, next) {
    try {
      const post = await postService.updatePost(req.params.id, req.user.userId, req.body);
      return res.status(200).json({
        success: true,
        message: "Post updated successfully",
        data: { post },
      });
    } catch (error) {
      next(error);
    }
  },

  async deletePost(req, res, next) {
    try {
      await postService.deletePost(req.params.id, req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Post deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  },

  async toggleLike(req, res, next) {
    try {
      const result = await likeService.toggleLike({
        userId: req.user.userId,
        targetType: "post",
        targetId: req.params.id,
      });

      const count = await likeService.getLikeCount({ targetType: "post", targetId: req.params.id });

      return res.status(200).json({
        success: true,
        message: result.liked ? "Post liked" : "Post unliked",
        data: { liked: result.liked, likeCount: count },
      });
    } catch (error) {
      next(error);
    }
  },

  async getNearbyPosts(req, res, next) {
    try {
      const { longitude, latitude, maxDistance } = req.query;
      if (!longitude || !latitude) {
        return res.status(400).json({
          success: false,
          message: "longitude and latitude are required",
        });
      }

      const result = await postService.getNearbyPosts({
        longitude: Number(longitude),
        latitude: Number(latitude),
        maxDistance: maxDistance ? Number(maxDistance) : 50000,
        isHiddenGem: req.query.isHiddenGem,
        page: req.query.page,
        limit: req.query.limit,
      });

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async searchPosts(req, res, next) {
    try {
      const result = await postService.searchPosts(req.query);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
};
