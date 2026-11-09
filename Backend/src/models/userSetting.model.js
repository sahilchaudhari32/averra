import mongoose from "mongoose";

const userSettingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    pushNotifications: {
      enabled: { type: Boolean, default: true },
      followNotifications: { type: Boolean, default: true },
      likeNotifications: { type: Boolean, default: true },
      commentNotifications: { type: Boolean, default: true },
      mentionNotifications: { type: Boolean, default: true },
      messageNotifications: { type: Boolean, default: true },
      reviewNotifications: { type: Boolean, default: true },
      locationApprovalNotifications: { type: Boolean, default: true },
    },
    emailNotifications: {
      enabled: { type: Boolean, default: true },
      marketing: { type: Boolean, default: false },
      security: { type: Boolean, default: true },
    },
    locationPrivacy: {
      type: String,
      enum: ["public_exact", "public_approximate", "restricted"],
      default: "public_exact",
    },
    showOnlineStatus: {
      type: Boolean,
      default: true,
    },
    allowMessagesFrom: {
      type: String,
      enum: ["everyone", "followers", "following", "no_one"],
      default: "everyone",
    },
    language: {
      type: String,
      default: "en",
    },
    theme: {
      type: String,
      enum: ["light", "dark", "system"],
      default: "system",
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const UserSetting = mongoose.model("UserSetting", userSettingSchema);

export default UserSetting;
