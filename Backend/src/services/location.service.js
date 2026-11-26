import Location from "../models/location.model.js";
import Destination from "../models/destination.model.js";
import VerificationRequest from "../models/verificationRequest.model.js";
import mongoose from "mongoose";
import ModerationLog from "../models/moderationLog.model.js";
import Post from "../models/post.model.js";

export const locationService = {
  async createLocation({
    submittedBy,
    name,
    country,
    stateRegion,
    city,
    latitude,
    longitude,
    category,
    description,
    images = [],
    bestTimeToVisit,
    estimatedDuration,
    travelDifficulty,
    entryFee,
    parking,
    transportation,
    accessibility,
    facilities,
    safetyInformation,
    environmentalGuidelines,
    locationPrivacy = "public_exact",
  }) {
    // Check for duplicates near these coordinates
    if (latitude && longitude) {
      const nearby = await Location.findOne({
        coordinates: {
          $geoWithin: {
            $centerSphere: [[longitude, latitude], 0.5 / 6378100], // 500m
          },
        },
        verificationStatus: { $nin: ["rejected", "removed"] },
      });

      if (nearby) {
        const error = new Error("A location already exists near these coordinates");
        error.statusCode = 409;
        error.data = { existingLocationId: nearby._id, existingName: nearby.name };
        throw error;
      }
    }

    const coordinatesPrivacy = locationPrivacy === "private" ? "private" : locationPrivacy;

    const locationData = {
      id: `loc_${Date.now()}`,
      name,
      countryName: country,
      countryCode: "",
      admin1Code: stateRegion || "",
      latitude: latitude || null,
      longitude: longitude || null,
      category: category || "",
      description: description || "",
      isUserSubmitted: true,
      submittedBy: submittedBy || null,
      verificationStatus: "pending",
      coordinatesPrivacy,
      images: images || [],
      bestTimeToVisit: bestTimeToVisit || "",
      estimatedDuration: estimatedDuration || "",
      difficulty: travelDifficulty || "",
      entryFee: entryFee || "",
      parking: parking || "",
      transportation: transportation || "",
      accessibility: accessibility || "",
      facilities: facilities || "",
      safetyInformation: safetyInformation || "",
      environmentalGuidelines: environmentalGuidelines || "",
    };

    if (latitude && longitude) {
      locationData.coordinates = { type: "Point", coordinates: [longitude, latitude] };

      if (coordinatesPrivacy === "public_approximate") {
        // Offset coordinates slightly for approximate privacy
        locationData.approximateCoordinates = {
          latitude: latitude + (Math.random() - 0.5) * 0.01,
          longitude: longitude + (Math.random() - 0.5) * 0.01,
        };
      }
    }

    const location = await Location.create(locationData);

    // Create verification request
    await VerificationRequest.create({
      userId: submittedBy,
      type: "location_verification",
      targetId: location._id,
      targetType: "location",
      status: "pending",
      submittedData: { name, category, description, locationPrivacy },
    });

    return location;
  },

  async getLocations({ page = 1, limit = 20, category, country, verificationStatus = "published", near, maxDistance = 50000 }) {
    const filter = { verificationStatus, isDemo: false };
    if (category) filter.category = category;
    if (country) filter.countryName = new RegExp(country, "i");

    let query = Location.find(filter);

    if (near) {
      const [lon, lat] = near.split(",").map(Number);
      query = Location.find({
        ...filter,
        coordinates: {
          $nearSphere: {
            $geometry: { type: "Point", coordinates: [lon, lat] },
            $maxDistance: maxDistance,
          },
        },
      });
    }

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [locations, total] = await Promise.all([
      query.sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      query.model.countDocuments(filter),
    ]);

    return {
      locations,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      page: Number(page),
      limit: Number(limit),
    };
  },

  async getLocationById(locationId, viewerId = null) {
    const isObjectId = mongoose.Types.ObjectId.isValid(locationId);
    let location = null;

    if (isObjectId) {
      location = await Location.findById(locationId).populate("submittedBy", "name username role");
    }
    if (!location) {
      location = await Location.findOne({ id: locationId }).populate("submittedBy", "name username role");
    }

    // Fallback to Destination slug or ObjectId (e.g. "ahmedabad", "jaipur", "tokyo")
    if (!location) {
      const destQuery = isObjectId
        ? { $or: [{ _id: locationId }, { id: locationId }] }
        : { id: new RegExp(`^${locationId}$`, "i") };
      const dest = await Destination.findOne(destQuery).lean();
      if (dest) {
        return {
          _id: dest._id,
          id: dest.id,
          name: dest.name,
          countryName: dest.countryName,
          countryCode: dest.countryCode,
          admin1Code: dest.state || "",
          latitude: dest.latitude ?? null,
          longitude: dest.longitude ?? null,
          category: "Destination",
          description: dest.fullDescription || dest.shortDescription || "",
          isUserSubmitted: false,
          verificationStatus: "verified",
          coordinatesPrivacy: "public_exact",
          images: dest.heroImage ? [{ url: dest.heroImage, publicId: "", caption: dest.name }] : [],
          bestTimeToVisit: dest.bestTimeToVisit || "",
          destinationSlug: dest.id,
        };
      }
    }

    if (!location) {
      const error = new Error("Location not found");
      error.statusCode = 404;
      throw error;
    }

    // Filter sensitive coordinates
    if (viewerId && location.submittedBy && location.submittedBy._id.toString() !== viewerId.toString()) {
      if (location.coordinatesPrivacy === "private") {
        location.coordinates = undefined;
        location.latitude = null;
        location.longitude = null;
      } else if (location.coordinatesPrivacy === "restricted") {
        location.coordinates = undefined;
        location.latitude = null;
        location.longitude = null;
      } else if (location.coordinatesPrivacy === "public_approximate" && location.approximateCoordinates) {
        location.latitude = location.approximateCoordinates.latitude;
        location.longitude = location.approximateCoordinates.longitude;
        location.coordinates = undefined;
      }
    }

    return location;
  },

  async searchLocations({ query, q, page = 1, limit = 20 }) {
    const searchTerm = query || q || "";
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const filter = searchTerm
      ? {
          $or: [
            { name: new RegExp(searchTerm, "i") },
            { asciiName: new RegExp(searchTerm, "i") },
            { countryName: new RegExp(searchTerm, "i") },
          ],
        }
      : {};

    const [locations, total] = await Promise.all([
      Location.find(filter).sort({ population: -1 }).skip(skip).limit(Number(limit)),
      Location.countDocuments(filter),
    ]);

    return { locations, total, totalPages: Math.ceil(total / Number(limit)), page: Number(page), limit: Number(limit) };
  },

  async moderateLocation(locationId, adminId, action, reason = "") {
    const location = await Location.findById(locationId);
    if (!location) {
      const error = new Error("Location not found");
      error.statusCode = 404;
      throw error;
    }

    const validActions = ["approve", "reject", "verify", "remove", "under_review"];
    if (!validActions.includes(action)) {
      const error = new Error("Invalid moderation action");
      error.statusCode = 400;
      throw error;
    }

    const statusMap = {
      approve: "published",
      reject: "rejected",
      verify: "verified",
      remove: "removed",
      under_review: "under_review",
    };

    location.verificationStatus = statusMap[action];
    await location.save();

    // Log moderation action
    await ModerationLog.create({
      adminId,
      action: `location_${action}`,
      targetType: "location",
      targetId: location._id,
      reason,
    });

    // Update verification request if exists
    await VerificationRequest.findOneAndUpdate(
      { targetId: location._id, targetType: "location" },
      { status: action === "reject" ? "rejected" : action === "verify" ? "approved" : "pending",
        reviewedBy: adminId,
        reviewedAt: new Date(),
        reviewNotes: reason }
    );

    return location;
  },

  async getPendingLocations({ page = 1, limit = 20 }) {
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [locations, total] = await Promise.all([
      Location.find({ verificationStatus: "pending" })
        .populate("submittedBy", "name username email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Location.countDocuments({ verificationStatus: "pending" }),
    ]);

    return { locations, total, totalPages: Math.ceil(total / Number(limit)), page: Number(page), limit: Number(limit) };
  },
};
