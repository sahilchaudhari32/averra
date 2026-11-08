import mongoose from "mongoose";

const ALLOWED_CATEGORIES = [
  "culture",
  "food",
  "adventure",
  "workshop",
  "neighbourhood",
  "wellness",
  "nightlife",
  "other",
  "culture-heritage",
  "food-drink",
  "nature-outdoors",
  "arts-crafts",
  "markets-shopping",
  "local-tours",
];

const experienceSchema = new mongoose.Schema(
  {
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Host is required"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: 3,
      maxlength: 200,
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: 10,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ALLOWED_CATEGORIES,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },
    neighbourhood: {
      type: String,
      trim: true,
      default: "",
    },
    approximateAddress: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price must be non-negative"],
    },
    currency: {
      type: String,
      default: "USD",
      trim: true,
    },
    durationMinutes: {
      type: Number,
      required: [true, "Duration is required"],
      min: [1, "Duration must be greater than 0"],
    },
    minGroupSize: {
      type: Number,
      default: 1,
      min: [1, "Minimum group size must be at least 1"],
    },
    maxGroupSize: {
      type: Number,
      default: 6,
      min: [1, "Maximum group size must be at least 1"],
    },
    externalId: {
      type: String,
      trim: true,
      index: true,
    },
    destinationId: {
      type: String,
      trim: true,
      index: true,
    },
    destinationName: {
      type: String,
      trim: true,
    },
    locationId: {
      type: String,
      trim: true,
      index: true,
    },
    experienceType: {
      type: String,
      trim: true,
      default: "guided-experience",
    },
    priceUnit: {
      type: String,
      trim: true,
      default: "per person",
    },
    meetingPoint: {
      type: String,
      trim: true,
      default: "",
    },
    exclusions: [
      {
        type: String,
        trim: true,
      },
    ],
    accessibility: {
      type: String,
      trim: true,
      default: "",
    },
    safetyInformation: {
      type: String,
      trim: true,
      default: "",
    },
    source: {
      type: String,
      trim: true,
      default: "AVERRA Verified",
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
    media: [
      {
        id: String,
        imageUrl: String,
        imageTitle: String,
        photographerName: String,
        copyrightOwner: String,
        license: String,
        attribution: String,
        source: String,
        isDemo: Boolean,
      },
    ],
    mediaIds: [
      {
        type: String,
        trim: true,
      },
    ],
    images: [
      {
        type: String,
        trim: true,
      },
    ],
    inclusions: [
      {
        type: String,
        trim: true,
      },
    ],
    requirements: [
      {
        type: String,
        trim: true,
      },
    ],
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "inactive"],
      default: "pending",
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: "",
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

experienceSchema.index({ hostId: 1 });
experienceSchema.index({ status: 1, city: 1, category: 1 });
experienceSchema.index({ title: "text", description: "text", neighbourhood: "text" });

const Experience = mongoose.model("Experience", experienceSchema);

export default Experience;
