import mongoose from "mongoose";
import { ALLOWED_CATEGORIES, MEDIA_ITEM_SCHEMA } from "./experience.constants.js";

const trimmedString = { type: String, trim: true };
const trimmedDefaultEmpty = { type: String, trim: true, default: "" };

const experienceSchema = new mongoose.Schema(
  {
    hostId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: [true, "Host is required"] },
    title: { ...trimmedString, required: [true, "Title is required"], minlength: 3, maxlength: 200 },
    summary: { ...trimmedDefaultEmpty, maxlength: 300 },
    description: { ...trimmedString, required: [true, "Description is required"], minlength: 10 },
    category: { type: String, required: [true, "Category is required"], enum: ALLOWED_CATEGORIES },
    tags: [trimmedString],
    city: { ...trimmedString, required: [true, "City is required"] },
    neighbourhood: trimmedDefaultEmpty,
    approximateAddress: trimmedDefaultEmpty,
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price must be non-negative"] },
    currency: { ...trimmedString, default: "USD" },
    durationMinutes: { type: Number, required: [true, "Duration is required"], min: [1, "Duration must be greater than 0"] },
    minGroupSize: { type: Number, default: 1, min: [1, "Minimum group size must be at least 1"] },
    maxGroupSize: { type: Number, default: 6, min: [1, "Maximum group size must be at least 1"] },
    externalId: { ...trimmedString, index: true },
    destinationId: { ...trimmedString, index: true },
    destinationName: trimmedString,
    locationId: { ...trimmedString, index: true },
    experienceType: { ...trimmedString, default: "guided-experience" },
    priceUnit: { ...trimmedString, default: "per person" },
    meetingPoint: trimmedDefaultEmpty,
    exclusions: [trimmedString],
    accessibility: trimmedDefaultEmpty,
    safetyInformation: trimmedDefaultEmpty,
    source: { ...trimmedString, default: "AVERRA Verified" },
    verifiedAt: { type: Date, default: null },
    isDemo: { type: Boolean, default: false, index: true },
    media: [MEDIA_ITEM_SCHEMA],
    mediaIds: [trimmedString],
    images: [trimmedString],
    inclusions: [trimmedString],
    requirements: [trimmedString],
    status: { type: String, enum: ["pending", "approved", "rejected", "inactive"], default: "pending" },
    rejectionReason: trimmedDefaultEmpty,
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

experienceSchema.index({ hostId: 1 });
experienceSchema.index({ status: 1, city: 1, category: 1 });
experienceSchema.index({ title: "text", description: "text", neighbourhood: "text" });

const Experience = mongoose.model("Experience", experienceSchema);

export default Experience;
