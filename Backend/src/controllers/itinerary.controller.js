import { validationResult } from "express-validator";
import { itineraryService } from "../services/itinerary.service.js";

export const itineraryController = {
  async list(req, res, next) {
    try {
      const itineraries = await itineraryService.listItineraries(req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Itineraries retrieved",
        data: itineraries,
      });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array().map((err) => ({
            field: err.path || err.param,
            message: err.msg,
          })),
        });
      }

      const itinerary = await itineraryService.createItinerary(req.user.userId, req.body);
      return res.status(201).json({
        success: true,
        message: "Itinerary created",
        data: { itinerary },
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const itinerary = await itineraryService.getItinerary(req.params.id, req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Itinerary retrieved",
        data: { itinerary },
      });
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array().map((err) => ({
            field: err.path || err.param,
            message: err.msg,
          })),
        });
      }

      const itinerary = await itineraryService.updateItinerary(
        req.params.id,
        req.user.userId,
        req.body
      );
      return res.status(200).json({
        success: true,
        message: "Itinerary updated",
        data: { itinerary },
      });
    } catch (error) {
      next(error);
    }
  },

  async delete(req, res, next) {
    try {
      await itineraryService.deleteItinerary(req.params.id, req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Itinerary deleted",
      });
    } catch (error) {
      next(error);
    }
  },
};
