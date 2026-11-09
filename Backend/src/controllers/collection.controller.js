import { collectionService, bookmarkService } from "../services/collection.service.js";

export const collectionController = {
  async createCollection(req, res, next) {
    try {
      const collection = await collectionService.createCollection({
        userId: req.user.userId,
        ...req.body,
      });
      return res.status(201).json({
        success: true,
        message: "Collection created successfully",
        data: { collection },
      });
    } catch (error) {
      next(error);
    }
  },

  async getCollections(req, res, next) {
    try {
      const collections = await collectionService.getUserCollections({
        userId: req.user.userId,
        includePrivate: true,
      });
      return res.status(200).json({
        success: true,
        data: { collections },
      });
    } catch (error) {
      next(error);
    }
  },

  async getCollectionById(req, res, next) {
    try {
      const collection = await collectionService.getCollectionById(
        req.params.id,
        req.user.userId
      );
      return res.status(200).json({
        success: true,
        data: { collection },
      });
    } catch (error) {
      next(error);
    }
  },

  async updateCollection(req, res, next) {
    try {
      const collection = await collectionService.updateCollection(
        req.params.id,
        req.user.userId,
        req.body
      );
      return res.status(200).json({
        success: true,
        message: "Collection updated",
        data: { collection },
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteCollection(req, res, next) {
    try {
      await collectionService.deleteCollection(req.params.id, req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Collection deleted",
      });
    } catch (error) {
      next(error);
    }
  },

  async toggleBookmark(req, res, next) {
    try {
      const { collectionId, targetType, targetId } = req.body;
      const result = await bookmarkService.toggleBookmark({
        userId: req.user.userId,
        collectionId,
        targetType,
        targetId,
      });
      return res.status(200).json({
        success: true,
        message: result.bookmarked ? "Saved to collection" : "Removed from collection",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async getBookmarks(req, res, next) {
    try {
      const result = await bookmarkService.getBookmarks({
        collectionId: req.params.id,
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
};
