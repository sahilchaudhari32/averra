import { followService } from "../services/follow.service.js";

export const followController = {
  async followUser(req, res, next) {
    try {
      const result = await followService.follow({
        followerId: req.user.userId,
        followingId: req.params.id,
      });
      return res.status(200).json({
        success: true,
        message: "Now following this user",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async unfollowUser(req, res, next) {
    try {
      const result = await followService.unfollow({
        followerId: req.user.userId,
        followingId: req.params.id,
      });
      return res.status(200).json({
        success: true,
        message: "Unfollowed user",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async getFollowers(req, res, next) {
    try {
      const result = await followService.getFollowers({
        userId: req.params.id,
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

  async getFollowing(req, res, next) {
    try {
      const result = await followService.getFollowing({
        userId: req.params.id,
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

  async getCounts(req, res, next) {
    try {
      const counts = await followService.getCounts({ userId: req.params.id });
      return res.status(200).json({
        success: true,
        data: counts,
      });
    } catch (error) {
      next(error);
    }
  },

  async isFollowing(req, res, next) {
    try {
      const isFollowing = await followService.isFollowing({
        followerId: req.user.userId,
        followingId: req.params.id,
      });
      return res.status(200).json({
        success: true,
        data: { isFollowing },
      });
    } catch (error) {
      next(error);
    }
  },
};
