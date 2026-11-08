import User from "../models/user.model.js";
import Experience from "../models/experience.model.js";
import Report from "../models/report.model.js";
import Booking from "../models/booking.model.js";
import Notification from "../models/notification.model.js";

export const adminService = {
  async getDashboardStats() {
    const [
      totalUsers,
      totalTourists,
      totalInsiders,
      totalExperiences,
      pendingModeration,
      approvedExperiences,
      totalBookings,
      pendingBookings,
      acceptedBookings,
      openReports,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "tourist" }),
      User.countDocuments({ role: "insider" }),
      Experience.countDocuments(),
      Experience.countDocuments({ status: "pending" }),
      Experience.countDocuments({ status: "approved" }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "pending" }),
      Booking.countDocuments({ status: "accepted" }),
      Report.countDocuments({ status: "open" }),
    ]);

    return {
      totalUsers,
      totalTourists,
      totalInsiders,
      totalExperiences,
      pendingModeration,
      approvedExperiences,
      totalBookings,
      pendingBookings,
      acceptedBookings,
      openReports,
    };
  },

  async listUsers(role) {
    const filter = role ? { role } : {};
    return User.find(filter).select("-passwordHash").sort({ createdAt: -1 });
  },

  async updateUserStatus(userId, status) {
    if (!["active", "suspended"].includes(status)) {
      const error = new Error("Invalid status. Must be active or suspended.");
      error.statusCode = 400;
      throw error;
    }
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { status } },
      { new: true }
    ).select("-passwordHash");
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }
    return user;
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

    const updated = await Experience.findByIdAndUpdate(
      experienceId,
      { $set: updates },
      { new: true }
    ).populate("hostId", "name email");

    try {
      await Notification.create({
        userId: experience.hostId,
        title: action === "approve" ? "Listing Approved" : "Listing Update",
        message: action === "approve"
          ? `Your experience "${experience.title}" is now published on AVERRA.`
          : `Your experience "${experience.title}" was rejected: ${reason || "Does not meet guidelines"}`,
        type: "moderation",
      });
    } catch (e) {
      console.error("Moderation notif error:", e.message);
    }

    return updated;
  },

  async listReports() {
    return Report.find()
      .populate("reporterId", "name email role")
      .sort({ createdAt: -1 });
  },

  async updateReportStatus(reportId, status, adminNote, adminId) {
    const report = await Report.findById(reportId);
    if (!report) {
      const error = new Error("Report not found");
      error.statusCode = 404;
      throw error;
    }
    report.status = status;
    if (adminNote) report.adminNote = adminNote;
    report.resolvedBy = adminId;
    await report.save();
    return report;
  },
};
