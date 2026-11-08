import { validationResult } from "express-validator";
import { experienceService } from "../services/experience.service.js";

export const experienceController = {
  async list(req, res, next) {
    try {
      const { experiences, meta } = await experienceService.listExperiences(req.query);
      return res.status(200).json({
        success: true,
        message: "Experiences retrieved",
        data: experiences,
        meta,
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const experience = await experienceService.getExperienceById(req.params.id);
      return res.status(200).json({
        success: true,
        message: "Experience retrieved",
        data: Object.assign(experience.toObject ? experience.toObject() : { ...experience }, { experience }),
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

      const experience = await experienceService.createExperience(req.user.userId, req.body);
      return res.status(201).json({
        success: true,
        message: "Experience created and submitted for moderation",
        data: { experience },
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

      const experience = await experienceService.updateExperience(
        req.params.id,
        req.user.userId,
        req.user.role,
        req.body
      );
      return res.status(200).json({
        success: true,
        message: "Experience updated successfully",
        data: { experience },
      });
    } catch (error) {
      next(error);
    }
  },

  async getHostExperiences(req, res, next) {
    try {
      const experiences = await experienceService.getHostExperiences(req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Host experiences retrieved",
        data: experiences,
      });
    } catch (error) {
      next(error);
    }
  },
};
