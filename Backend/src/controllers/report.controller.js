import { validationResult } from "express-validator";
import { reportService } from "../services/report.service.js";

export const reportController = {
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

      const report = await reportService.createReport(req.user.userId, req.body);
      return res.status(201).json({
        success: true,
        message: "Report submitted",
        data: { report },
      });
    } catch (error) {
      next(error);
    }
  },
};
