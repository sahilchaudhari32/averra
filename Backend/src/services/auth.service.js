import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const getJwtSecret = () => {
  return process.env.JWT_ACCESS_SECRET || "replace_with_a_long_random_secret_in_production";
};
const JWT_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || "1h";

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

const comparePassword = async (plainPassword, hash) => {
  return bcrypt.compare(plainPassword, hash);
};

const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN });
};

export const authService = {
  async register({ name, email, password, role, bio, homeCity, languages, providerType, phone }) {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      const error = new Error("User with this email already exists");
      error.statusCode = 409;
      throw error;
    }

    // Security requirement: Admin registration must NEVER be publicly available
    let assignedRole = role || "tourist";
    if (assignedRole === "admin") {
      assignedRole = "tourist";
    }
    if (!["tourist", "insider"].includes(assignedRole)) {
      assignedRole = "tourist";
    }

    const passwordHash = await hashPassword(password);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: assignedRole,
      bio: bio || "",
      homeCity: homeCity || "",
      languages: Array.isArray(languages) ? languages : [],
      providerType: assignedRole === "insider" ? (providerType || "host") : "",
      phone: phone || "",
      status: "active",
    });

    const token = generateToken(user._id, user.role);

    const safeUser = {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      homeCity: user.homeCity,
      languages: user.languages,
      providerType: user.providerType,
      phone: user.phone,
      status: user.status,
    };

    return { user: safeUser, token };
  },

  async login({ email, password }) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    if (user.status === "suspended") {
      const error = new Error("This account has been suspended");
      error.statusCode = 403;
      throw error;
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    const token = generateToken(user._id, user.role);

    const safeUser = {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      homeCity: user.homeCity,
      languages: user.languages,
      providerType: user.providerType,
      phone: user.phone,
      consentToPublishContact: user.consentToPublishContact,
      phonePublic: user.phonePublic,
      whatsappPublic: user.whatsappPublic,
      emailPublic: user.emailPublic,
      verificationStatus: user.verificationStatus,
      status: user.status,
    };

    return { user: safeUser, token };
  },

  async forgotPassword({ email }) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Don't leak user existence for privacy
      return { success: true, message: "If that email exists, an OTP has been sent." };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOtp = otp;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
    await user.save();

    console.log(`[AVERRA AUTH] Password reset OTP for ${user.email}: ${otp}`);
    return {
      success: true,
      message: "If that email exists, an OTP has been sent.",
      otpDemoPreview: process.env.NODE_ENV !== "production" ? otp : undefined,
    };
  },

  async resetPassword({ email, otp, newPassword }) {
    const user = await User.findOne({
      email: email.toLowerCase(),
      resetPasswordOtp: otp,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      const error = new Error("Invalid or expired OTP");
      error.statusCode = 400;
      throw error;
    }

    user.passwordHash = await hashPassword(newPassword);
    user.resetPasswordOtp = null;
    user.resetPasswordExpires = null;
    await user.save();

    return { success: true, message: "Password reset successful. You can now log in." };
  },

  async getMe(userId) {
    const user = await User.findById(userId).select("-passwordHash");
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }
    return {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      interests: user.interests,
      homeCity: user.homeCity,
      languages: user.languages,
      providerType: user.providerType,
      phone: user.phone,
      consentToPublishContact: user.consentToPublishContact,
      phonePublic: user.phonePublic,
      whatsappPublic: user.whatsappPublic,
      emailPublic: user.emailPublic,
      verificationStatus: user.verificationStatus,
      status: user.status,
    };
  },

  async updateProfile(userId, updates) {
    const allowedFields = [
      "name",
      "bio",
      "homeCity",
      "interests",
      "avatarUrl",
      "languages",
      "phone",
      "providerType",
      "meetingPoint",
      "workingHours",
      "website",
      "consentToPublishContact",
      "phonePublic",
      "whatsappPublic",
      "emailPublic",
    ];
    const filteredUpdates = {};
    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field];
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: filteredUpdates },
      { new: true, runValidators: true }
    ).select("-passwordHash");

    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    return {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      interests: user.interests,
      homeCity: user.homeCity,
      languages: user.languages,
      providerType: user.providerType,
      phone: user.phone,
      consentToPublishContact: user.consentToPublishContact,
      phonePublic: user.phonePublic,
      whatsappPublic: user.whatsappPublic,
      emailPublic: user.emailPublic,
      verificationStatus: user.verificationStatus,
      status: user.status,
    };
  },
};
