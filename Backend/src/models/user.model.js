import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    username: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      maxlength: 50,
      match: [/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
    },
    role: {
      type: String,
      enum: ["tourist", "insider", "admin"],
      default: "tourist",
    },
    accountStatus: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
      index: true,
    },
    bio: {
      type: String,
      maxlength: 500,
      default: "",
    },
    avatarUrl: {
      type: String,
      default: "",
    },
    interests: [
      {
        type: String,
        trim: true,
      },
    ],
    homeCity: {
      type: String,
      trim: true,
      default: "",
    },
    homeCountry: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    preferredLanguage: {
      type: String,
      trim: true,
      default: "English",
    },
    languages: [
      {
        type: String,
        trim: true,
      },
    ],
    providerType: {
      type: String,
      enum: ["guide", "seller", "experience_provider", "local_explorer", "photographer", "host", ""],
      default: "",
    },
    businessName: {
      type: String,
      trim: true,
      default: "",
    },
    serviceAreas: [
      {
        type: String,
        trim: true,
      },
    ],
    meetingPoint: {
      type: String,
      trim: true,
      default: "",
    },
    workingHours: {
      type: String,
      trim: true,
      default: "",
    },
    website: {
      type: String,
      trim: true,
      default: "",
    },
    verificationStatus: {
      type: String,
      enum: ["unverified", "verified", "pending"],
      default: "unverified",
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    consentToPublishContact: {
      type: Boolean,
      default: false,
    },
    phonePublic: {
      type: String,
      trim: true,
      default: "",
    },
    whatsappPublic: {
      type: String,
      trim: true,
      default: "",
    },
    emailPublic: {
      type: String,
      trim: true,
      default: "",
    },
    resetPasswordOtp: {
      type: String,
      default: null,
    },
    resetPasswordExpires: {
      type: Date,
      default: null,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      default: null,
    },
    emailVerificationExpires: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },
  },
  { timestamps: true }
);

// Compound indexes
userSchema.index({ role: 1, accountStatus: 1 });
userSchema.index({ emailVerified: 1 });

const User = mongoose.model("User", userSchema);

export default User;
