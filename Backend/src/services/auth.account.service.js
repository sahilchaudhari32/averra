import User from "../models/user.model.js";
import Session from "../models/session.model.js";
import UserSetting from "../models/userSetting.model.js";
import ApiError from "../utils/ApiError.js";
import { ALLOWED_PROFILE_FIELDS, buildSafeUser, comparePassword, hashPassword } from "../utils/auth.helpers.js";

export const authAccountMethods = {
  async verifyEmail(token) {
    const user = await User.findOne({ emailVerificationToken: token, emailVerificationExpires: { $gt: new Date() } });
    if (!user) throw new ApiError(400, "Invalid or expired email verification token");

    user.emailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpires = null;
    if (user.accountStatus === "pending") user.accountStatus = "approved";
    await user.save();
    return { success: true, message: "Email verified successfully" };
  },

  async forgotPassword({ email }) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return { success: true, message: "If that email exists, a reset OTP has been sent." };

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOtp = otp;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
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
    if (!user) throw new ApiError(400, "Invalid or expired OTP");

    user.passwordHash = await hashPassword(newPassword);
    user.resetPasswordOtp = null;
    user.resetPasswordExpires = null;
    await Session.updateMany({ userId: user._id, isRevoked: false }, { isRevoked: true });
    await user.save();
    return { success: true, message: "Password reset successfully. Please log in again." };
  },

  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId);
    if (!user) throw new ApiError(404, "User not found");

    const isMatch = await comparePassword(currentPassword, user.passwordHash);
    if (!isMatch) throw new ApiError(400, "Current password is incorrect");

    user.passwordHash = await hashPassword(newPassword);
    await Session.updateMany({ userId, isRevoked: false }, { isRevoked: true });
    await user.save();
    return { success: true, message: "Password changed successfully. Please log in again." };
  },

  async getMe(userId) {
    const user = await User.findById(userId).select("-passwordHash");
    if (!user) throw new ApiError(404, "User not found");
    return buildSafeUser(user);
  },

  async updateProfile(userId, updates) {
    const filteredUpdates = {};
    for (const field of ALLOWED_PROFILE_FIELDS) {
      if (updates[field] !== undefined) filteredUpdates[field] = updates[field];
    }

    if (filteredUpdates.username) {
      const cleanUsername = filteredUpdates.username.toLowerCase();
      const existingUsername = await User.findOne({ username: cleanUsername, _id: { $ne: userId } });
      if (existingUsername) throw new ApiError(409, "Username is already taken");
      filteredUpdates.username = cleanUsername;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: filteredUpdates },
      { new: true, runValidators: true }
    ).select("-passwordHash");
    if (!user) throw new ApiError(404, "User not found");
    return buildSafeUser(user);
  },

  async deactivateAccount(userId) {
    const user = await User.findById(userId);
    if (!user) throw new ApiError(404, "User not found");
    user.status = "suspended";
    await Session.updateMany({ userId, isRevoked: false }, { isRevoked: true });
    await user.save();
    return { success: true, message: "Account deactivated successfully" };
  },

  async getAdminCount() {
    return User.countDocuments({ role: "admin" });
  },

  async createAdmin({ name, email, password }) {
    const cleanEmail = email.toLowerCase();
    const existingAdmin = await User.findOne({ email: cleanEmail });
    if (existingAdmin) throw new ApiError(409, "Admin with this email already exists");

    const user = await User.create({
      name,
      email: cleanEmail,
      passwordHash: await hashPassword(password),
      role: "admin",
      accountStatus: "approved",
      emailVerified: true,
      status: "active",
    });
    await UserSetting.create({ userId: user._id });
    return buildSafeUser(user);
  },
};
