import mongoose from "mongoose";

const bookmarkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collection",
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ["post", "location", "destination", "experience"],
      required: true,
      index: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate bookmarks
bookmarkSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });

// Compound indexes
bookmarkSchema.index({ collectionId: 1, createdAt: -1 });
bookmarkSchema.index({ userId: 1, targetType: 1 });

const Bookmark = mongoose.model("Bookmark", bookmarkSchema);

export default Bookmark;
