import mongoose from "mongoose";
import Location from "../models/location.model.js";
import Destination from "../models/destination.model.js";
import ApiError from "../utils/ApiError.js";
import { buildLocationData, mapDestinationFallback, maskLocationCoordinates } from "../utils/location.helpers.js";

const MODERATION_STATUS_MAP = {
  approve: "published",
  reject: "rejected",
  verify: "verified",
  remove: "removed",
  under_review: "under_review",
};

export const locationService = {
  async createLocation(input) {
    const { submittedBy, name, category, description, locationPrivacy = "public_exact", latitude, longitude } = input;
    if (latitude && longitude) {
      const nearby = await Location.findOne({
        coordinates: { $geoWithin: { $centerSphere: [[longitude, latitude], 0.5 / 6378100] } },
        verificationStatus: { $nin: ["rejected", "removed"] },
      });
      if (nearby) {
        const error = new ApiError(409, "A location already exists near these coordinates");
        error.data = { existingLocationId: nearby._id, existingName: nearby.name };
        throw error;
      }
    }

    const location = await Location.create(buildLocationData(input));
    return location;
  },

  async getLocations({ page = 1, limit = 20, category, country, verificationStatus = "published", near, maxDistance = 50000 }) {
    const filter = { verificationStatus, isDemo: false };
    if (category) filter.category = category;
    if (country) filter.countryName = new RegExp(country, "i");

    let queryFilter = filter;
    if (near) {
      const [lon, lat] = near.split(",").map(Number);
      queryFilter = {
        ...filter,
        coordinates: { $nearSphere: { $geometry: { type: "Point", coordinates: [lon, lat] }, $maxDistance: maxDistance } },
      };
    }

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
    const [locations, total] = await Promise.all([
      Location.find(queryFilter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Location.countDocuments(filter),
    ]);
    return { locations, total, totalPages: Math.ceil(total / Number(limit)), page: Number(page), limit: Number(limit) };
  },

  async getLocationById(locationId, viewerId = null) {
    const isObjectId = mongoose.Types.ObjectId.isValid(locationId);
    let location = isObjectId ? await Location.findById(locationId).populate("submittedBy", "name username role") : null;
    if (!location) location = await Location.findOne({ id: locationId }).populate("submittedBy", "name username role");

    if (!location) {
      const destQuery = isObjectId ? { $or: [{ _id: locationId }, { id: locationId }] } : { id: new RegExp(`^${locationId}$`, "i") };
      const dest = await Destination.findOne(destQuery).lean();
      if (dest) return mapDestinationFallback(dest);
      throw new ApiError(404, "Location not found");
    }
    return maskLocationCoordinates(location, viewerId);
  },

  async searchLocations({ query, q, page = 1, limit = 20 }) {
    const searchTerm = query || q || "";
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
    const filter = searchTerm
      ? { $or: [{ name: new RegExp(searchTerm, "i") }, { asciiName: new RegExp(searchTerm, "i") }, { countryName: new RegExp(searchTerm, "i") }] }
      : {};

    const [locations, total] = await Promise.all([
      Location.find(filter).sort({ population: -1 }).skip(skip).limit(Number(limit)),
      Location.countDocuments(filter),
    ]);
    return { locations, total, totalPages: Math.ceil(total / Number(limit)), page: Number(page), limit: Number(limit) };
  },

  async moderateLocation(locationId, adminId, action, reason = "") {
    const location = await Location.findById(locationId);
    if (!location) throw new ApiError(404, "Location not found");
    if (!MODERATION_STATUS_MAP[action]) throw new ApiError(400, "Invalid moderation action");

    location.verificationStatus = MODERATION_STATUS_MAP[action];
    await location.save();
    return location;
  },

  async getPendingLocations({ page = 1, limit = 20 }) {
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
    const [locations, total] = await Promise.all([
      Location.find({ verificationStatus: "pending" }).populate("submittedBy", "name username email").sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Location.countDocuments({ verificationStatus: "pending" }),
    ]);
    return { locations, total, totalPages: Math.ceil(total / Number(limit)), page: Number(page), limit: Number(limit) };
  },
};
