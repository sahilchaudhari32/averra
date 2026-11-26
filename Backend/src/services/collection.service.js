import crypto from "crypto";
import Collection from "../models/collection.model.js";
import Bookmark from "../models/bookmark.model.js";
import Location from "../models/location.model.js";
import Post from "../models/post.model.js";

export const collectionService = {
  async createCollection({ userId, name, description, coverImage, isPublic, isShareable }) {
    let shareToken = "";
    if (isShareable || isPublic) {
      shareToken = crypto.randomBytes(16).toString("hex");
    }

    const collection = await Collection.create({
      userId,
      name,
      description: description || "",
      coverImage: coverImage || "",
      isPublic: isPublic === true,
      isShareable: isShareable === true,
      shareToken,
    });

    return collection;
  },

  async getUserCollections({ userId, includePrivate = true }) {
    const filter = { userId };
    if (!includePrivate) {
      filter.isPublic = true;
    }

    return Collection.find(filter).sort({ createdAt: -1 });
  },

  async getCollectionById(collectionId, userId = null) {
    const collection = await Collection.findById(collectionId);
    if (!collection) {
      const error = new Error("Collection not found");
      error.statusCode = 404;
      throw error;
    }

    if (!collection.isPublic && collection.userId.toString() !== userId) {
      const error = new Error("Collection is private");
      error.statusCode = 403;
      throw error;
    }

    return collection;
  },

  async updateCollection(collectionId, userId, updates) {
    const collection = await Collection.findById(collectionId);
    if (!collection) {
      const error = new Error("Collection not found");
      error.statusCode = 404;
      throw error;
    }

    if (collection.userId.toString() !== userId) {
      const error = new Error("Not authorized to edit this collection");
      error.statusCode = 403;
      throw error;
    }

    const allowedFields = ["name", "description", "coverImage", "isPublic", "isShareable"];
    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        collection[field] = updates[field];
      }
    }

    if (updates.isShareable || updates.isPublic) {
      if (!collection.shareToken) {
        collection.shareToken = crypto.randomBytes(16).toString("hex");
      }
    }

    await collection.save();
    return collection;
  },

  async deleteCollection(collectionId, userId) {
    const collection = await Collection.findById(collectionId);
    if (!collection) {
      const error = new Error("Collection not found");
      error.statusCode = 404;
      throw error;
    }

    if (collection.userId.toString() !== userId) {
      const error = new Error("Not authorized to delete this collection");
      error.statusCode = 403;
      throw error;
    }

    await Bookmark.deleteMany({ collectionId });
    await Collection.findByIdAndDelete(collectionId);
    return { success: true, message: "Collection deleted" };
  },
};

export const bookmarkService = {
  async toggleBookmark({ userId, collectionId, targetType, targetId }) {
    const existingBookmark = await Bookmark.findOne({ userId, targetType, targetId });

    if (existingBookmark) {
      await Bookmark.findByIdAndDelete(existingBookmark._id);
      await Collection.findByIdAndUpdate(collectionId, { $inc: { itemCount: -1 } });
      return { bookmarked: false };
    }

    await Bookmark.create({ userId, collectionId, targetType, targetId });
    await Collection.findByIdAndUpdate(collectionId, { $inc: { itemCount: 1 } });
    return { bookmarked: true };
  },

  async getBookmarks({ collectionId, page = 1, limit = 20 }) {
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [bookmarks, total] = await Promise.all([
      Bookmark.find({ collectionId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Bookmark.countDocuments({ collectionId }),
    ]);

    return { bookmarks, total, totalPages: Math.ceil(total / Number(limit)), page: Number(page), limit: Number(limit) };
  },
};
