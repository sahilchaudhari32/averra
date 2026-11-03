import Report from "../models/report.model.js";
import Experience from "../models/experience.model.js";
import User from "../models/user.model.js";

export const reportService = {
  async createReport(reporterId, data) {
    const { targetType, targetId, reason, details } = data;

    // Validate target exists
    if (targetType === "experience") {
      const target = await Experience.findById(targetId);
      if (!target) {
        const error = new Error("Experience not found");
        error.statusCode = 404;
        throw error;
      }
    } else if (targetType === "user") {
      const target = await User.findById(targetId);
      if (!target) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
      }
    }

    return Report.create({
      reporterId,
      targetType,
      targetId,
      reason,
      details: details || "",
    });
  },
};
