import Experience from "../models/experience.model.js";
import User from "../models/user.model.js";

const ALLOWED_UPDATE_FIELDS = [
  "title",
  "summary",
  "description",
  "category",
  "tags",
  "city",
  "neighbourhood",
  "approximateAddress",
  "price",
  "currency",
  "durationMinutes",
  "minGroupSize",
  "maxGroupSize",
  "images",
  "inclusions",
  "requirements",
];

export const experienceService = {
  async listExperiences({ q, city, category, priceMin, priceMax, durationMin, durationMax, page, limit, sort }) {
    const filter = { status: "approved" };

    if (city) filter.city = new RegExp(city, "i");
    if (category) filter.category = category;
    if (priceMin !== undefined || priceMax !== undefined) {
      filter.price = {};
      if (priceMin !== undefined) filter.price.$gte = Number(priceMin);
      if (priceMax !== undefined) filter.price.$lte = Number(priceMax);
    }
    if (durationMin !== undefined || durationMax !== undefined) {
      filter.durationMinutes = {};
      if (durationMin !== undefined) filter.durationMinutes.$gte = Number(durationMin);
      if (durationMax !== undefined) filter.durationMinutes.$lte = Number(durationMax);
    }
    if (q) {
      filter.$text = { $search: q };
    }

    const skip = (page - 1) * limit;

    let sortOption = { createdAt: -1 };
    switch (sort) {
      case "price_asc":
        sortOption = { price: 1 };
        break;
      case "price_desc":
        sortOption = { price: -1 };
        break;
      case "duration_asc":
        sortOption = { durationMinutes: 1 };
        break;
      case "duration_desc":
        sortOption = { durationMinutes: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const [experiences, total] = await Promise.all([
      Experience.find(filter)
        .populate("hostId", "name bio avatarUrl")
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      Experience.countDocuments(filter),
    ]);

    return {
      experiences,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getExperienceById(experienceId) {
    const experience = await Experience.findById(experienceId).populate(
      "hostId",
      "name bio avatarUrl interests homeCity"
    );
    if (!experience) {
      const error = new Error("Experience not found");
      error.statusCode = 404;
      throw error;
    }
    return experience;
  },

  async createExperience(hostId, data) {
    const host = await User.findById(hostId);
    if (!host) {
      const error = new Error("Host not found");
      error.statusCode = 404;
      throw error;
    }

    if (host.role !== "insider" && host.role !== "admin") {
      const error = new Error("Only insiders can create experiences");
      error.statusCode = 403;
      throw error;
    }

    const experience = await Experience.create({
      ...data,
      hostId,
      status: "pending",
    });

    return experience;
  },

  async updateExperience(experienceId, userId, userRole, data) {
    const experience = await Experience.findById(experienceId);
    if (!experience) {
      const error = new Error("Experience not found");
      error.statusCode = 404;
      throw error;
    }

    const isOwner = experience.hostId.toString() === userId;
    const isAdmin = userRole === "admin";

    if (!isOwner && !isAdmin) {
      const error = new Error("Not authorized to update this experience");
      error.statusCode = 403;
      throw error;
    }

    const filteredUpdates = {};
    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (data[field] !== undefined) {
        filteredUpdates[field] = data[field];
      }
    }

    // Only admins can change status via this endpoint
    if (userRole !== "admin") {
      delete filteredUpdates.status;
      delete filteredUpdates.rejectionReason;
    }

    const updated = await Experience.findByIdAndUpdate(
      experienceId,
      { $set: filteredUpdates },
      { new: true, runValidators: true }
    ).populate("hostId", "name bio avatarUrl");

    return updated;
  },

  async getHostExperiences(hostId) {
    return Experience.find({ hostId }).sort({ createdAt: -1 });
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

    return updated;
  },
};
