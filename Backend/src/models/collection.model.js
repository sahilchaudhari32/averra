import mongoose from "mongoose";

const collectionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Collection name is required"],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    coverImage: {
      type: String,
      default: "",
    },
    isPublic: {
      type: Boolean,
      default: false,
      index: true,
    },
    isShareable: {
      type: Boolean,
      default: false,
    },
    shareToken: {
      type: String,
      default: "",
      unique: true,
      sparse: true,
    },
    itemCount: {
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

// Compound indexes
collectionSchema.index({ userId: 1, isPublic: 1, createdAt: -1 });
collectionSchema.index({ isPublic: 1, createdAt: -1 });

const Collection = mongoose.model("Collection", collectionSchema);

export default Collection;
