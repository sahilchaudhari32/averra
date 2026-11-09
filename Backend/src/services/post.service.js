import Post from "../models/post.model.js";
import Location from "../models/location.model.js";
import User from "../models/user.model.js";
import { v2 as cloudinary } from "cloudinary";

export const postService = {
  async createPost({
    authorId,
    title,
    caption,
    destinationId,
    destinationName,
    locationId,
    locationName,
    coordinates,
    locationPrivacy,
    category,
    images,
    hashtags,
    mentions,
    travelInfo,
    status = "published",
    isDraft = false,
  }) {
    const postData = {
      authorId,
      title,
      caption,
      destinationId: destinationId || null,
      destinationName: destinationName || "",
      locationId: locationId || null,
      locationName: locationName || "",
      locationPrivacy: locationPrivacy || "public_exact",
      category: category || "",
      images: images || [],
      hashtags: hashtags || [],
      mentions: mentions || [],
      travelInfo: travelInfo || {},
      status: isDraft ? "draft" : status,
      isDraft,
      moderationStatus: status === "published" ? "pending" : "draft",
    };

    if (coordinates && coordinates.latitude && coordinates.longitude) {
      postData.coordinates = {
        type: "Point",
        coordinates: [coordinates.longitude, coordinates.latitude],
      };
    }

    const post = await Post.create(postData);
    return post;
  },

  async getPosts({ page = 1, limit = 20, category, authorId, status = "published", moderationStatus = "approved", sort = "createdAt" }) {
    const filter = { status, moderationStatus };
    if (category) filter.category = category;
    if (authorId) filter.authorId = authorId;

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate("authorId", "name username avatarUrl role verificationStatus")
        .populate("destinationId", "name countryName heroImage")
        .populate("locationId", "name countryName")
        .sort({ [sort]: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Post.countDocuments(filter),
    ]);

    return {
      posts,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      page: Number(page),
      limit: Number(limit),
    };
  },

  async getPostById(postId, viewerId = null) {
    const post = await Post.findById(postId)
      .populate("authorId", "name username avatarUrl role verificationStatus")
      .populate("destinationId", "name countryName heroImage")
      .populate("locationId", "name countryName");

    if (!post) {
      const error = new Error("Post not found");
      error.statusCode = 404;
      throw error;
    }

    // Filter coordinates based on privacy
    if (viewerId && post.authorId && post.authorId._id.toString() !== viewerId.toString()) {
      if (post.locationPrivacy === "restricted" || post.locationPrivacy === "private") {
        post.coordinates = undefined;
        post.locationName = post.locationPrivacy === "private" ? "Private Location" : post.locationName;
      }
    }

    return post;
  },

  async updatePost(postId, userId, updates) {
    const post = await Post.findById(postId);
    if (!post) {
      const error = new Error("Post not found");
      error.statusCode = 404;
      throw error;
    }

    if (post.authorId.toString() !== userId) {
      const error = new Error("Not authorized to edit this post");
      error.statusCode = 403;
      throw error;
    }

    const allowedFields = [
      "title",
      "caption",
      "category",
      "locationPrivacy",
      "travelInfo",
      "status",
      "images",
      "hashtags",
      "mentions",
    ];

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        post[field] = updates[field];
      }
    }

    if (updates.coordinates) {
      post.coordinates = {
        type: "Point",
        coordinates: [updates.coordinates.longitude, updates.coordinates.latitude],
      };
    }

    await post.save();
    return post;
  },

  async deletePost(postId, userId) {
    const post = await Post.findById(postId);
    if (!post) {
      const error = new Error("Post not found");
      error.statusCode = 404;
      throw error;
    }

    if (post.authorId.toString() !== userId) {
      const error = new Error("Not authorized to delete this post");
      error.statusCode = 403;
      throw error;
    }

    await Post.findByIdAndDelete(postId);
    return { success: true, message: "Post deleted successfully" };
  },

  async getNearbyPosts({ longitude, latitude, maxDistance = 50000, page = 1, limit = 20 }) {
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [posts, total] = await Promise.all([
      Post.find({
        status: "published",
        moderationStatus: "approved",
        coordinates: {
          $geoWithin: {
            $centerSphere: [[Number(longitude), Number(latitude)], maxDistance / 6378100],
          },
        },
      })
        .populate("authorId", "name username avatarUrl role verificationStatus")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Post.countDocuments({
        status: "published",
        moderationStatus: "approved",
        coordinates: {
          $geoWithin: {
            $centerSphere: [[Number(longitude), Number(latitude)], maxDistance / 6378100],
          },
        },
      }),
    ]);

    return {
      posts,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      page: Number(page),
      limit: Number(limit),
    };
  },

  async searchPosts({ query, page = 1, limit = 20 }) {
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
    const filter = {
      status: "published",
      moderationStatus: "approved",
      $or: [
        { title: new RegExp(query, "i") },
        { caption: new RegExp(query, "i") },
        { locationName: new RegExp(query, "i") },
        { destinationName: new RegExp(query, "i") },
      ],
    };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate("authorId", "name username avatarUrl")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Post.countDocuments(filter),
    ]);

    return { posts, total, totalPages: Math.ceil(total / Number(limit)), page: Number(page), limit: Number(limit) };
  },
};
