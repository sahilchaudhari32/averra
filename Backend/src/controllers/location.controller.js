import { locationService } from "../services/location.service.js";

export const locationController = {
  async createLocation(req, res, next) {
    try {
      const location = await locationService.createLocation({
        submittedBy: req.user.userId,
        ...req.body,
      });
      return res.status(201).json({
        success: true,
        message: "Location submitted for review",
        data: { location },
      });
    } catch (error) {
      next(error);
    }
  },

  async getLocations(req, res, next) {
    try {
      const result = await locationService.getLocations(req.query);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async getLocationById(req, res, next) {
    try {
      const location = await locationService.getLocationById(
        req.params.id,
        req.user ? req.user.userId : null
      );
      return res.status(200).json({
        success: true,
        data: { location },
      });
    } catch (error) {
      next(error);
    }
  },

  async searchLocations(req, res, next) {
    try {
      const q = req.query.query || req.query.q || "";
      const result = await locationService.searchLocations({ ...req.query, query: q, q });
      return res.status(200).json({
        success: true,
        data: result.locations || result,
        pagination: {
          total: result.total,
          page: result.page,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async moderateLocation(req, res, next) {
    try {
      const { action, reason } = req.body;
      const location = await locationService.moderateLocation(
        req.params.id,
        req.user.userId,
        action,
        reason
      );
      return res.status(200).json({
        success: true,
        message: `Location ${action}ed`,
        data: { location },
      });
    } catch (error) {
      next(error);
    }
  },

  async getPendingLocations(req, res, next) {
    try {
      const result = await locationService.getPendingLocations(req.query);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
};
