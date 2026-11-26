import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 200,
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    destinationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Destination",
      default: null,
      index: true,
    },
    destinationName: {
      type: String,
      trim: true,
      default: "",
    },
    countryName: {
      type: String,
      trim: true,
      default: "",
      index: true,
    },
    countryCode: {
      type: String,
      trim: true,
      default: "",
      index: true,
    },
    isHiddenGem: {
      type: Boolean,
      default: false,
      index: true,
    },
    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Location",
      default: null,
      index: true,
    },
    locationName: {
      type: String,
      trim: true,
      default: "",
    },
    coordinates: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] },
    },
    locationPrivacy: {
      type: String,
      enum: ["public_exact", "public_approximate", "restricted", "private"],
      default: "public_exact",
    },
    category: {
      type: String,
      trim: true,
      default: "",
      index: true,
    },
    images: [
      {
        url: { type: String, required: true },
        thumbnailUrl: { type: String, default: "" },
        publicId: { type: String, default: "" },
        caption: { type: String, default: "" },
        order: { type: Number, default: 0 },
      },
    ],
    hashtags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    mentions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    travelInfo: {
      bestTimeToVisit: { type: String, default: "" },
      estimatedDuration: { type: String, default: "" },
      difficulty: { type: String, default: "" },
      entryFee: { type: String, default: "" },
      accessibility: { type: String, default: "" },
      safetyInformation: { type: String, default: "" },
    },
    included: [{ type: String, trim: true }],
    notIncluded: [{ type: String, trim: true }],
    safetyDetails: [{ type: String, trim: true }],
    ratingAverage: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived", "rejected", "removed"],
      default: "published",
      index: true,
    },
    isDraft: {
      type: Boolean,
      default: false,
    },
    likeCount: {
      type: Number,
      default: 0,
      index: true,
    },
    commentCount: {
      type: Number,
      default: 0,
    },
    saveCount: {
      type: Number,
      default: 0,
      index: true,
    },
    reportCount: {
      type: Number,
      default: 0,
    },
    moderationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected", "flagged"],
      default: "approved",
      index: true,
    },
    moderationNote: {
      type: String,
      default: "",
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Geospatial index for nearby post search
postSchema.index({ coordinates: "2dsphere" });

// Compound indexes for feed queries
postSchema.index({ authorId: 1, createdAt: -1 });
postSchema.index({ status: 1, moderationStatus: 1, createdAt: -1 });
postSchema.index({ category: 1, createdAt: -1 });
postSchema.index({ likeCount: -1, createdAt: -1 });
postSchema.index({ saveCount: -1, createdAt: -1 });
postSchema.index({ destinationId: 1, createdAt: -1 });

const Post = mongoose.model("Post", postSchema);

export default Post;
