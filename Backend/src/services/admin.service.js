import User from "../models/user.model.js";
import Experience from "../models/experience.model.js";
import Report from "../models/report.model.js";

export const adminService = {
  async listUsers() {
    return User.find().select("-passwordHash").sort({ createdAt: -1 });
  },

  async getModerationQueue(status) {
    const filter = status ? { status } : {};
    return Experience.find(filter)
      .populate("hostId", "name email role")
      .sort({ createdAt: -1 });
  },

  async moderateExperience(experienceId, action, reason, adminId) {
    const experience = await Experience.findById(experienceId);
    if (!experience) {
      const error = new Error("Experience not found");
      error.statusCode = 404;
      throw error;
    }

    const updates = {};
    if (action === "approve") {
      updates.status = "approved";
      updates.rejectionReason = "";
    } else if (action === "reject") {
      updates.status = "rejected";
      updates.rejectionReason = reason || "";
    } else if (action === "deactivate") {
      updates.status = "inactive";
    } else {
      const error = new Error("Invalid moderation action");
      error.statusCode = 400;
      throw error;
    }

    return Experience.findByIdAndUpdate(
      experienceId,
      { $set: updates },
      { new: true }
    ).populate("hostId", "name email");
  },

  async listReports() {
    return Report.find()
      .populate("reporterId", "name email role")
      .sort({ createdAt: -1 });
  },
};
