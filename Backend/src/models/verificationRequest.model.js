import mongoose from "mongoose";

const verificationRequestSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["insider_verification", "location_verification", "content_verification"],
      required: true,
      index: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      index: true,
    },
    targetType: {
      type: String,
      enum: ["location", "post", "experience", "none"],
      default: "none",
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
      index: true,
    },
    submittedData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    reviewNotes: {
      type: String,
      default: "",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    documents: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: "" },
        type: { type: String, default: "" }, // id_proof, business_license, etc.
      },
    ],
  },
  { timestamps: true }
);

// Compound indexes
verificationRequestSchema.index({ userId: 1, status: 1 });
verificationRequestSchema.index({ type: 1, status: 1, createdAt: -1 });

const VerificationRequest = mongoose.model("VerificationRequest", verificationRequestSchema);

export default VerificationRequest;
