import Follow from "../models/follow.model.js";
import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";

export const followService = {
  async follow({ followerId, followingId }) {
    if (followerId.toString() === followingId.toString()) {
      const error = new Error("Cannot follow yourself");
      error.statusCode = 400;
      throw error;
    }

    const existingFollow = await Follow.findOne({ followerId, followingId });
    if (existingFollow) {
      const error = new Error("Already following this user");
      error.statusCode = 409;
      throw error;
    }

    const followingUser = await User.findById(followingId);
    if (!followingUser) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    await Follow.create({ followerId, followingId });

    // Create notification
    await Notification.create({
      userId: followingId,
      actorId: followerId,
      type: "follow",
      content: "Started following you",
      read: false,
    });

    return { followed: true };
  },

  async unfollow({ followerId, followingId }) {
    const result = await Follow.findOneAndDelete({ followerId, followingId });
    if (!result) {
      const error = new Error("Not following this user");
      error.statusCode = 400;
      throw error;
    }
    return { unfollowed: true };
  },

  async getFollowers({ userId, page = 1, limit = 20 }) {
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [follows, total] = await Promise.all([
      Follow.find({ followingId: userId })
        .populate("followerId", "name username avatarUrl role verificationStatus")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Follow.countDocuments({ followingId: userId }),
    ]);

    return {
      followers: follows.map((f) => f.followerId),
      total,
      totalPages: Math.ceil(total / Number(limit)),
      page: Number(page),
      limit: Number(limit),
    };
  },

  async getFollowing({ userId, page = 1, limit = 20 }) {
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [follows, total] = await Promise.all([
      Follow.find({ followerId: userId })
        .populate("followingId", "name username avatarUrl role verificationStatus")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Follow.countDocuments({ followerId: userId }),
    ]);

    return {
      following: follows.map((f) => f.followingId),
      total,
      totalPages: Math.ceil(total / Number(limit)),
      page: Number(page),
      limit: Number(limit),
    };
  },

  async isFollowing({ followerId, followingId }) {
    const follow = await Follow.findOne({ followerId, followingId });
    return !!follow;
  },

  async getCounts({ userId }) {
    const [followersCount, followingCount] = await Promise.all([
      Follow.countDocuments({ followingId: userId }),
      Follow.countDocuments({ followerId: userId }),
    ]);
    return { followersCount, followingCount };
  },
};

export const blockService = {
  async blockUser({ blockerId, blockedId }) {
    // Implementation would use a Block model
    return { success: true, message: "User blocked" };
  },
};
