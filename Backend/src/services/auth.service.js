import crypto from "crypto";
import User from "../models/user.model.js";
import Session from "../models/session.model.js";
import UserSetting from "../models/userSetting.model.js";
import ApiError from "../utils/ApiError.js";
import { buildSafeUser, comparePassword, createUserSession, hashPassword, hashToken } from "../utils/auth.helpers.js";
import { authAccountMethods } from "./auth.account.service.js";

export const authService = {
  async registerTourist({ name, email, username, password, country, preferredLanguage, profileImage, bio, city, travelInterests }) {
    const cleanEmail = email ? email.trim().toLowerCase() : "";
    const cleanUsername = username && username.trim() ? username.trim().toLowerCase() : undefined;

    if (await User.findOne({ email: cleanEmail })) {
      throw new ApiError(409, "User with this email already exists");
    }
    if (cleanUsername && (await User.findOne({ username: cleanUsername }))) {
      throw new ApiError(409, "Username is already taken");
    }

    const user = await User.create({
      name: name.trim(),
      username: cleanUsername,
      email: cleanEmail,
      passwordHash: await hashPassword(password),
      role: "tourist",
      accountStatus: "pending",
      bio: bio || "",
      homeCity: city || "",
      homeCountry: country || "",
      preferredLanguage: preferredLanguage || "English",
      interests: Array.isArray(travelInterests) ? travelInterests : [],
      avatarUrl: profileImage || "",
      status: "active",
    });

    await UserSetting.create({ userId: user._id });
    const emailVerificationToken = crypto.randomBytes(32).toString("hex");
    user.emailVerificationToken = emailVerificationToken;
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    const { accessToken, refreshToken } = await createUserSession(user);
    return {
      user: buildSafeUser(user),
      accessToken,
      refreshToken,
      emailVerificationToken,
      message: "Account created. Please verify your email address.",
    };
  },

  async login({ email, password, deviceInfo, ipAddress, userAgent }) {
    if (!email || !password) throw new ApiError(400, "Email/username and password are required");

    const cleanInput = email.trim().toLowerCase();
    const user = await User.findOne({ $or: [{ email: cleanInput }, { username: cleanInput }] });
    if (!user) throw new ApiError(401, "Invalid email or password");
    if (user.status === "suspended") throw new ApiError(403, "This account has been suspended");
    if (user.accountStatus === "rejected") throw new ApiError(403, "This account has been rejected");

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) throw new ApiError(401, "Invalid email or password");

    const { accessToken, refreshToken } = await createUserSession(user, { deviceInfo, ipAddress, userAgent });
    return { user: buildSafeUser(user), accessToken, refreshToken };
  },

  async refreshToken({ refreshToken, deviceInfo, ipAddress, userAgent }) {
    const session = await Session.findOne({
      refreshTokenHash: hashToken(refreshToken),
      isRevoked: false,
      expiresAt: { $gt: new Date() },
    });
    if (!session) throw new ApiError(401, "Invalid or expired refresh token");

    const user = await User.findById(session.userId);
    if (!user || user.status === "suspended") throw new ApiError(401, "User not found or suspended");

    session.isRevoked = true;
    await session.save();

    const tokens = await createUserSession(user, {
      deviceInfo: deviceInfo || session.deviceInfo,
      ipAddress: ipAddress || session.ipAddress,
      userAgent: userAgent || session.userAgent,
    });
    return { user: buildSafeUser(user), ...tokens };
  },

  async logout(userId, refreshToken) {
    if (refreshToken) {
      await Session.updateOne({ userId, refreshTokenHash: hashToken(refreshToken), isRevoked: false }, { isRevoked: true });
    }
    return { success: true, message: "Logged out successfully" };
  },

  async logoutAllDevices(userId) {
    await Session.updateMany({ userId, isRevoked: false }, { isRevoked: true });
    return { success: true, message: "Logged out from all devices" };
  },

  async getActiveSessions(userId) {
    return Session.find({ userId, isRevoked: false, expiresAt: { $gt: new Date() } }).select("-refreshTokenHash -accessTokenHash");
  },

  async revokeSession(userId, sessionId) {
    await Session.findOneAndUpdate({ _id: sessionId, userId }, { isRevoked: true });
    return { success: true, message: "Session revoked" };
  },

  ...authAccountMethods,
};
