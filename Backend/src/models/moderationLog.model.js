import mongoose from "mongoose";

const moderationLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ["user", "location", "post", "comment", "review", "experience", "report"],
      required: true,
      index: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    reason: {
      type: String,
      trim: true,
      default: "",
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// Compound indexes
moderationLogSchema.index({ adminId: 1, createdAt: -1 });
moderationLogSchema.index({ targetType: 1, targetId: 1 });
moderationLogSchema.index({ action: 1, createdAt: -1 });

const ModerationLog = mongoose.model("ModerationLog", moderationLogSchema);

export default ModerationLog;
