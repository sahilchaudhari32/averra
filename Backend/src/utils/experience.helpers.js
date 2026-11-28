import Notification from "../models/notification.model.js";

export const ALLOWED_UPDATE_FIELDS = [
  "title", "summary", "description", "category", "tags", "city",
  "destinationId", "destinationName", "locationId", "neighbourhood",
  "approximateAddress", "meetingPoint", "price", "currency", "priceUnit",
  "durationMinutes", "minGroupSize", "maxGroupSize", "images", "media",
  "mediaIds", "inclusions", "exclusions", "requirements", "accessibility",
  "safetyInformation",
];

const SORT_OPTIONS = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  duration_asc: { durationMinutes: 1 },
  duration_desc: { durationMinutes: -1 },
  rating_desc: { ratingAverage: -1, ratingCount: -1 },
};

export const buildExperienceQuery = (params) => {
  const { q, city, destinationId, locationId, category, priceMin, priceMax, durationMin, durationMax, sort, isDemo } = params;
  const filter = { status: "approved" };

  if (destinationId) {
    filter.$or = [{ destinationId }, { city: new RegExp(`^${destinationId}$`, "i") }];
  } else if (city) {
    filter.city = new RegExp(`^${city}$`, "i");
  }
  if (locationId) filter.locationId = locationId;
  if (category && category !== "all") filter.category = category;
  if (isDemo !== undefined) filter.isDemo = isDemo === "true" || isDemo === true;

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
    const regex = new RegExp(q, "i");
    filter.$or = [{ title: regex }, { description: regex }, { summary: regex }, { neighbourhood: regex }, { city: regex }];
  }

  return { filter, sortOption: SORT_OPTIONS[sort] || { createdAt: -1 } };
};

export const notifyExperienceModeration = async (experience, action, reason) => {
  try {
    if (action !== "approve" && action !== "reject") return;
    await Notification.create({
      userId: experience.hostId,
      title: action === "approve" ? "Listing Approved!" : "Listing Needs Attention",
      message:
        action === "approve"
          ? `Your experience "${experience.title}" has been approved and is now live on AVERRA.`
          : `Your experience "${experience.title}" was rejected: ${reason || "Does not meet listing guidelines"}.`,
      type: "moderation",
      data: { experienceId: experience._id },
    });
  } catch (notifErr) {
    console.error("Failed to send moderation notification:", notifErr.message);
  }
};
