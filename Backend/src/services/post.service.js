import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import { ALLOWED_POST_UPDATE_FIELDS, buildPostFilter, calcDistanceKm, normalizeCoordinates } from "../utils/post.helpers.js";

export const postService = {
  async createPost(input) {
    const {
      authorId, title, caption, destinationId = null, destinationName = "", locationId = null,
      locationName = "", countryName = "", countryCode = "", coordinates, locationPrivacy = "public_exact",
      category = "", images = [], hashtags = [], mentions = [], travelInfo = {}, included = [],
      notIncluded = [], safetyDetails = [], isHiddenGem = false, status = "published", isDraft = false,
    } = input;

    const postData = {
      authorId, title, caption, destinationId, destinationName, locationId, locationName,
      countryName, countryCode, locationPrivacy, category, images, hashtags, mentions,
      travelInfo, included, notIncluded, safetyDetails,
      isHiddenGem: Boolean(isHiddenGem),
      status: isDraft ? "draft" : status,
      isDraft: Boolean(isDraft),
      moderationStatus: status === "published" && !isDraft ? "approved" : "pending",
    };

    const point = normalizeCoordinates(coordinates);
    if (point) postData.coordinates = point;

    return Post.create(postData);
  },

  async getPosts({ page = 1, limit = 20, sort = "createdAt", ...rest }) {
    const filter = buildPostFilter(rest);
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

    return { posts, total, totalPages: Math.ceil(total / Number(limit)), page: Number(page), limit: Number(limit) };
  },

  async getPostById(postId, viewerId = null) {
    const post = await Post.findById(postId)
      .populate("authorId", "name username avatarUrl role verificationStatus")
      .populate("destinationId", "name countryName heroImage")
      .populate("locationId", "name countryName");

    if (!post) throw new ApiError(404, "Post not found");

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
    if (!post) throw new ApiError(404, "Post not found");
    if (post.authorId.toString() !== userId) throw new ApiError(403, "Not authorized to edit this post");

    for (const field of ALLOWED_POST_UPDATE_FIELDS) {
      if (updates[field] !== undefined) post[field] = updates[field];
    }
    if (updates.coordinates) {
      post.coordinates = { type: "Point", coordinates: [updates.coordinates.longitude, updates.coordinates.latitude] };
    }
    await post.save();
    return post;
  },

  async deletePost(postId, userId) {
    const post = await Post.findById(postId);
    if (!post) throw new ApiError(404, "Post not found");
    if (post.authorId.toString() !== userId) throw new ApiError(403, "Not authorized to delete this post");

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
      coordinates: { $geoWithin: { $centerSphere: [[lon, lat], maxDistance / 6378100] } },
    };
    if (isHiddenGem !== undefined) geoFilter.isHiddenGem = Boolean(isHiddenGem === "true" || isHiddenGem === true);

    const [rawPosts, total] = await Promise.all([
      Post.find(geoFilter).populate("authorId", "name username avatarUrl role verificationStatus").sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Post.countDocuments(geoFilter),
    ]);

    const posts = rawPosts.map((p) => {
      const doc = p.toObject();
      if (doc.coordinates?.coordinates) {
        const [pLon, pLat] = doc.coordinates.coordinates;
        doc.distanceKm = calcDistanceKm(lat, lon, pLat, pLon);
      }
      return doc;
    });

    return { posts, total, totalPages: Math.ceil(total / Number(limit)), page: Number(page), limit: Number(limit) };
  },

  async searchPosts({ query, page = 1, limit = 20 }) {
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
    const regex = new RegExp(query, "i");
    const filter = {
      status: "published",
      $or: [{ title: regex }, { caption: regex }, { locationName: regex }, { destinationName: regex }, { category: regex }, { hashtags: regex }],
    };

    const [posts, total, matchingUsers] = await Promise.all([
      Post.find(filter).populate("authorId", "name username avatarUrl role").sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Post.countDocuments(filter),
      User.find({ $or: [{ name: regex }, { username: regex }] }).select("name username avatarUrl role bio").limit(10),
    ]);

    return { posts, total, totalPages: Math.ceil(total / Number(limit)), page: Number(page), limit: Number(limit), users: matchingUsers };
  },
};
