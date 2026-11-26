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
    countryName,
    countryCode,
    coordinates,
    locationPrivacy,
    category,
    images,
    hashtags,
    mentions,
    travelInfo,
    included,
    notIncluded,
    safetyDetails,
    isHiddenGem = false,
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
      countryName: countryName || "",
      countryCode: countryCode || "",
      locationPrivacy: locationPrivacy || "public_exact",
      category: category || "",
      images: images || [],
      hashtags: hashtags || [],
      mentions: mentions || [],
      travelInfo: travelInfo || {},
      included: included || [],
      notIncluded: notIncluded || [],
      safetyDetails: safetyDetails || [],
      isHiddenGem: Boolean(isHiddenGem),
      status: isDraft ? "draft" : status,
      isDraft: Boolean(isDraft),
      moderationStatus: status === "published" && !isDraft ? "approved" : "pending",
    };

    if (coordinates) {
      if (typeof coordinates.latitude === "number" && typeof coordinates.longitude === "number") {
        postData.coordinates = {
          type: "Point",
          coordinates: [coordinates.longitude, coordinates.latitude],
        };
      } else if (Array.isArray(coordinates.coordinates) && coordinates.coordinates.length === 2) {
        postData.coordinates = {
          type: "Point",
          coordinates: [Number(coordinates.coordinates[0]), Number(coordinates.coordinates[1])],
        };
      }
    }

    const post = await Post.create(postData);
    return post;
  },

  async getPosts({ page = 1, limit = 20, category, authorId, country, isHiddenGem, status = "published", moderationStatus, sort = "createdAt" }) {
    const filter = { status };
    if (moderationStatus) {
      filter.moderationStatus = moderationStatus;
    } else {
      filter.moderationStatus = { $ne: "rejected" };
    }
    if (category) filter.category = category;
    if (authorId) filter.authorId = authorId;
    if (isHiddenGem !== undefined) filter.isHiddenGem = Boolean(isHiddenGem === "true" || isHiddenGem === true);
    if (country) {
      filter.$or = [
        { countryName: new RegExp(country, "i") },
        { countryCode: new RegExp(country, "i") },
        { destinationName: new RegExp(country, "i") },
        { locationName: new RegExp(country, "i") },
      ];
    }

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

  async getNearbyPosts({ longitude, latitude, maxDistance = 50000, isHiddenGem, page = 1, limit = 20 }) {
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
    const lon = Number(longitude);
    const lat = Number(latitude);

    const geoFilter = {
      status: "published",
      locationPrivacy: { $ne: "private" },
      coordinates: {
        $geoWithin: {
          $centerSphere: [[lon, lat], maxDistance / 6378100],
        },
      },
    };

    if (isHiddenGem !== undefined) {
      geoFilter.isHiddenGem = Boolean(isHiddenGem === "true" || isHiddenGem === true);
    }

    const [rawPosts, total] = await Promise.all([
      Post.find(geoFilter)
        .populate("authorId", "name username avatarUrl role verificationStatus")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Post.countDocuments(geoFilter),
    ]);

    // Calculate distance in km
    const posts = rawPosts.map((p) => {
      const doc = p.toObject();
      if (doc.coordinates && doc.coordinates.coordinates) {
        const [pLon, pLat] = doc.coordinates.coordinates;
        // Haversine formula
        const dLat = ((pLat - lat) * Math.PI) / 180;
        const dLon = ((pLon - lon) * Math.PI) / 180;
        const a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos((lat * Math.PI) / 180) * Math.cos((pLat * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distanceKm = Math.round(6371 * c * 10) / 10;
        doc.distanceKm = distanceKm;
      }
      return doc;
    });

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
    const regex = new RegExp(query, "i");
    const filter = {
      status: "published",
      $or: [
        { title: regex },
        { caption: regex },
        { locationName: regex },
        { destinationName: regex },
        { category: regex },
        { hashtags: regex },
      ],
    };

    const [posts, total, matchingUsers] = await Promise.all([
      Post.find(filter)
        .populate("authorId", "name username avatarUrl role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Post.countDocuments(filter),
      User.find({
        $or: [{ name: regex }, { username: regex }],
      })
        .select("name username avatarUrl role bio")
        .limit(10),
    ]);

    return { posts, total, totalPages: Math.ceil(total / Number(limit)), page: Number(page), limit: Number(limit), users: matchingUsers };
  },
};
