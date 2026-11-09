import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      trim: true,
    },
    geonameId: {
      type: Number,
      default: null,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    asciiName: {
      type: String,
      trim: true,
      default: "",
    },
    countryCode: {
      type: String,
      trim: true,
      default: "",
    },
    countryName: {
      type: String,
      trim: true,
      default: "",
    },
    admin1Code: {
      type: String,
      trim: true,
      default: "",
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },
    population: {
      type: Number,
      default: 0,
    },
    timezone: {
      type: String,
      trim: true,
      default: "",
    },
    source: {
      type: String,
      default: "GeoNames",
    },
    license: {
      type: String,
      default: "CC BY 4.0",
    },
    attribution: {
      type: String,
      default: "Data from GeoNames, CC BY 4.0",
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
    // User-submitted hidden gem fields
    isUserSubmitted: {
      type: Boolean,
      default: false,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    category: {
      type: String,
      trim: true,
      default: "",
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "published", "under_review", "verified", "rejected", "removed"],
      default: "pending",
      index: true,
    },
    coordinatesPrivacy: {
      type: String,
      enum: ["public_exact", "public_approximate", "restricted", "private"],
      default: "public_exact",
    },
    coordinates: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] },
    },
    approximateCoordinates: {
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: "" },
        caption: { type: String, default: "" },
      },
    ],
    bestTimeToVisit: { type: String, default: "" },
    estimatedDuration: { type: String, default: "" },
    difficulty: { type: String, default: "" },
    entryFee: { type: String, default: "" },
    parking: { type: String, default: "" },
    transportation: { type: String, default: "" },
    accessibility: { type: String, default: "" },
    facilities: { type: String, default: "" },
    safetyInformation: { type: String, default: "" },
    environmentalGuidelines: { type: String, default: "" },
    likeCount: {
      type: Number,
      default: 0,
      index: true,
    },
    saveCount: {
      type: Number,
      default: 0,
      index: true,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reportCount: {
      type: Number,
      default: 0,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Text search index
locationSchema.index({ name: "text", asciiName: "text", countryName: "text", description: "text" });
locationSchema.index({ name: 1, countryCode: 1 });
locationSchema.index({ population: -1 });

// Geospatial 2dsphere index for nearby search
locationSchema.index({ coordinates: "2dsphere" });

// Compound indexes for discovery
locationSchema.index({ verificationStatus: 1, category: 1, createdAt: -1 });
locationSchema.index({ countryCode: 1, category: 1 });
locationSchema.index({ likeCount: -1, createdAt: -1 });
locationSchema.index({ saveCount: -1, createdAt: -1 });

const Location = mongoose.model("Location", locationSchema);

export default Location;

