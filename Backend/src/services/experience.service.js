import Experience from "../models/experience.model.js";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import { ALLOWED_UPDATE_FIELDS, buildExperienceQuery, notifyExperienceModeration } from "../utils/experience.helpers.js";

const HOST_LIST_FIELDS =
  "name bio avatarUrl providerType languages phonePublic whatsappPublic emailPublic consentToPublishContact verificationStatus";
const HOST_DETAIL_FIELDS = `${HOST_LIST_FIELDS} homeCity`;

export const experienceService = {
  async listExperiences(params) {
    const { page = 1, limit = 20 } = params;
    const { filter, sortOption } = buildExperienceQuery(params);
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [experiences, total] = await Promise.all([
      Experience.find(filter).populate("hostId", HOST_LIST_FIELDS).sort(sortOption).skip(skip).limit(Number(limit)),
      Experience.countDocuments(filter),
    ]);

    return {
      experiences,
      meta: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    };
  },

  async getExperienceById(experienceId) {
    const experience = await Experience.findById(experienceId).populate("hostId", HOST_DETAIL_FIELDS);
    if (!experience) throw new ApiError(404, "Experience not found");
    return experience;
  },

  async createExperience(hostId, data) {
    const host = await User.findById(hostId);
    if (!host) throw new ApiError(404, "Host not found");
    if (host.role !== "tourist" && host.role !== "admin") {
      throw new ApiError(403, "Only tourists or admins can create experiences");
    }
    return Experience.create({ ...data, hostId, status: "pending" });
  },

  async updateExperience(experienceId, userId, userRole, data) {
    const experience = await Experience.findById(experienceId);
    if (!experience) throw new ApiError(404, "Experience not found");

    const isOwner = experience.hostId.toString() === userId;
    if (!isOwner && userRole !== "admin") throw new ApiError(403, "Not authorized to update this experience");

    const filteredUpdates = {};
    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (data[field] !== undefined) filteredUpdates[field] = data[field];
    }
    if (userRole !== "admin") {
      delete filteredUpdates.status;
      delete filteredUpdates.rejectionReason;
    }

    return Experience.findByIdAndUpdate(
      experienceId,
      { $set: filteredUpdates },
      { new: true, runValidators: true }
    ).populate("hostId", "name bio avatarUrl");
  },

  async getHostExperiences(hostId) {
    return Experience.find({ hostId }).sort({ createdAt: -1 });
  },

  async moderateExperience(experienceId, action, reason) {
    const experience = await Experience.findById(experienceId);
    if (!experience) throw new ApiError(404, "Experience not found");

    const actionUpdates = {
      approve: { status: "approved", rejectionReason: "" },
      reject: { status: "rejected", rejectionReason: reason || "" },
      deactivate: { status: "inactive" },
    };
    const updates = actionUpdates[action];
    if (!updates) throw new ApiError(400, "Invalid moderation action");

    const updated = await Experience.findByIdAndUpdate(
      experienceId,
      { $set: updates },
      { new: true }
    ).populate("hostId", "name email");

    await notifyExperienceModeration(experience, action, reason);
    return updated;
  },
};
