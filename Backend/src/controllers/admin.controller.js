import { validationResult } from "express-validator";
import { adminService } from "../services/admin.service.js";

export const adminController = {
  async getDashboardStats(req, res, next) {
    try {
      const stats = await adminService.getDashboardStats();
      return res.status(200).json({
        success: true,
        message: "Dashboard statistics retrieved",
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },

  async listUsers(req, res, next) {
    try {
      const users = await adminService.listUsers(req.query.role);
      return res.status(200).json({
        success: true,
        message: "Users retrieved",
        data: users,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateUserStatus(req, res, next) {
    try {
      const user = await adminService.updateUserStatus(req.params.id, req.body.status);
      return res.status(200).json({
        success: true,
        message: `User status updated to ${req.body.status}`,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  },

  async moderationQueue(req, res, next) {
    try {
      const experiences = await adminService.getModerationQueue(req.query.status);
      return res.status(200).json({
        success: true,
        message: "Moderation queue retrieved",
        data: experiences,
      });
    } catch (error) {
      next(error);
    }
  },

  async moderateExperience(req, res, next) {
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

      const experience = await adminService.moderateExperience(
        req.params.id,
        req.body.action,
        req.body.reason,
        req.user.userId
      );
      return res.status(200).json({
        success: true,
        message: `Experience ${req.body.action}ed`,
        data: { experience },
      });
    } catch (error) {
      next(error);
    }
  },

  async listReports(req, res, next) {
    try {
      const reports = await adminService.listReports();
      return res.status(200).json({
        success: true,
        message: "Reports retrieved",
        data: reports,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateReportStatus(req, res, next) {
    try {
      const report = await adminService.updateReportStatus(
        req.params.id,
        req.body.status,
        req.body.adminNote,
        req.user.userId
      );
      return res.status(200).json({
        success: true,
        message: `Report status updated to ${req.body.status}`,
        data: { report },
      });
    } catch (error) {
      next(error);
    }
  },
};
