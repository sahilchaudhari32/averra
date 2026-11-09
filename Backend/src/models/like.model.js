import mongoose from "mongoose";

const likeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ["post", "comment", "location", "review"],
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

// Prevent duplicate likes: one like per user per target
likeSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: likeSchema.indexes });

// Compound indexes for counts
likeSchema.index({ targetType: 1, targetId: 1 });
likeSchema.index({ userId: 1, createdAt: -1 });

const Like = mongoose.model("Like", likeSchema);

export default Like;
