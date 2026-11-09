import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/user.model.js";
import Session from "../models/session.model.js";
import UserSetting from "../models/userSetting.model.js";
import VerificationRequest from "../models/verificationRequest.model.js";

const getJwtSecret = () => {
  return process.env.JWT_ACCESS_SECRET || "replace_with_a_long_random_secret_in_production";
};
const getRefreshSecret = () => {
  return process.env.JWT_REFRESH_SECRET || "replace_with_a_long_random_refresh_secret_in_production";
};
const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || "15m";
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

const comparePassword = async (plainPassword, hash) => {
  return bcrypt.compare(plainPassword, hash);
};

const generateAccessToken = (userId, role) => {
  return jwt.sign({ userId, role, type: "access" }, getJwtSecret(), { expiresIn: JWT_ACCESS_EXPIRES_IN });
};

const generateRefreshToken = () => {
  return crypto.randomBytes(40).toString("hex");
};

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const INSIDER_TYPE_MAP = {
  individual_guide: "guide",
  artisan_craftsperson: "seller",
  culinary_host: "experience_provider",
  local_historian: "guide",
};

const normalizeInsiderType = (type) => {
  if (!type) return "guide";
  return INSIDER_TYPE_MAP[type] || type;
};

const buildSafeUser = (user) => {
  return {
    userId: user._id.toString(),
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    accountStatus: user.accountStatus,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    interests: user.interests,
    homeCity: user.homeCity,
    homeCountry: user.homeCountry,
    phone: user.phone,
    preferredLanguage: user.preferredLanguage,
    languages: user.languages,
    providerType: user.providerType,
    businessName: user.businessName,
    serviceAreas: user.serviceAreas,
    meetingPoint: user.meetingPoint,
    workingHours: user.workingHours,
    website: user.website,
    verificationStatus: user.verificationStatus,
    verifiedAt: user.verifiedAt,
    consentToPublishContact: user.consentToPublishContact,
    phonePublic: user.phonePublic,
    whatsappPublic: user.whatsappPublic,
    emailPublic: user.emailPublic,
    emailVerified: user.emailVerified,
    status: user.status,
    createdAt: user.createdAt,
  };
};

export const authService = {
  async registerTourist({
    name,
    email,
    username,
    password,
    country,
    preferredLanguage,
    termsAndPrivacy,
    profileImage,
    bio,
    city,
    travelInterests,
    favouriteTravelCategories,
  }) {
    const cleanEmail = email ? email.trim().toLowerCase() : "";
    const cleanUsername = username && username.trim() ? username.trim().toLowerCase() : undefined;

    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      const error = new Error("User with this email already exists");
      error.statusCode = 409;
      throw error;
    }

    if (cleanUsername) {
      const existingUsername = await User.findOne({ username: cleanUsername });
      if (existingUsername) {
        const error = new Error("Username is already taken");
        error.statusCode = 409;
        throw error;
      }
    }

    const passwordHash = await hashPassword(password);

    const user = await User.create({
      name: name.trim(),
      username: cleanUsername,
      email: cleanEmail,
      passwordHash,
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

    // Create default user settings
    await UserSetting.create({ userId: user._id });

    // Generate email verification token
    const emailVerificationToken = crypto.randomBytes(32).toString("hex");
    user.emailVerificationToken = emailVerificationToken;
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await user.save();

    // Create session with refresh token
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashToken(refreshToken);
    const accessToken = generateAccessToken(user._id, user.role);

    await Session.create({
      userId: user._id,
      refreshTokenHash,
      accessTokenHash: hashToken(accessToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const safeUser = buildSafeUser(user);

    return {
      user: safeUser,
      accessToken,
      refreshToken,
      emailVerificationToken,
      message: "Account created. Please verify your email address.",
    };
  },

  async registerLocalInsider({
    name,
    email,
    username,
    password,
    country,
    city,
    localInsiderType,
    profileImage,
    bio,
    businessName,
    languages,
    areasServed,
    experienceCategories,
    publicContactInformation,
    consentToPublishContact,
  }) {
    const cleanEmail = email ? email.trim().toLowerCase() : "";
    const cleanUsername = username && username.trim() ? username.trim().toLowerCase() : undefined;

    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      const error = new Error("User with this email already exists");
      error.statusCode = 409;
      throw error;
    }

    if (cleanUsername) {
      const existingUsername = await User.findOne({ username: cleanUsername });
      if (existingUsername) {
        const error = new Error("Username is already taken");
        error.statusCode = 409;
        throw error;
      }
    }

    const normalizedType = normalizeInsiderType(localInsiderType);
    const validTypes = ["guide", "seller", "experience_provider", "local_explorer", "photographer", "host"];
    if (!validTypes.includes(normalizedType)) {
      const error = new Error(`Invalid local insider type: ${localInsiderType}`);
      error.statusCode = 400;
      throw error;
    }

    const passwordHash = await hashPassword(password);

    const user = await User.create({
      name: name.trim(),
      username: cleanUsername,
      email: cleanEmail,
      passwordHash,
      role: "insider",
      accountStatus: "pending",
      bio: bio || "",
      homeCity: city || "",
      homeCountry: country || "",
      providerType: normalizedType,
      businessName: businessName || "",
      languages: Array.isArray(languages) ? languages : [],
      serviceAreas: Array.isArray(areasServed) ? areasServed : [],
      interests: Array.isArray(experienceCategories) ? experienceCategories : [],
      avatarUrl: profileImage || "",
      consentToPublishContact: consentToPublishContact === true,
      phonePublic: publicContactInformation?.phone || "",
      whatsappPublic: publicContactInformation?.whatsapp || "",
      emailPublic: publicContactInformation?.email || "",
      status: "active",
    });

    // Create verification request for review process
    await VerificationRequest.create({
      userId: user._id,
      type: "insider_verification",
      status: "pending",
      submittedData: {
        localInsiderType: normalizedType,
        businessName,
        languages,
        areasServed,
        experienceCategories,
        publicContactInformation,
        consentToPublishContact,
      },
    });

    // Create default user settings
    await UserSetting.create({ userId: user._id });

    // Generate email verification token
    const emailVerificationToken = crypto.randomBytes(32).toString("hex");
    user.emailVerificationToken = emailVerificationToken;
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    // Create session with refresh token
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashToken(refreshToken);
    const accessToken = generateAccessToken(user._id, user.role);

    await Session.create({
      userId: user._id,
      refreshTokenHash,
      accessTokenHash: hashToken(accessToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const safeUser = buildSafeUser(user);

    return {
      user: safeUser,
      accessToken,
      refreshToken,
      emailVerificationToken,
      message: "Local Insider account created. Verification request submitted for review.",
    };
  },

  async login({ email, password, deviceInfo, ipAddress, userAgent }) {
    if (!email || !password) {
      const error = new Error("Email/username and password are required");
      error.statusCode = 400;
      throw error;
    }

    const cleanInput = email.trim().toLowerCase();
    // Support login with either email or username
    const user = await User.findOne({
      $or: [{ email: cleanInput }, { username: cleanInput }],
    });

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

    if (user.accountStatus === "rejected") {
      const error = new Error("This account has been rejected");
      error.statusCode = 403;
      throw error;
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    // Revoke all existing sessions for this device or implement session rotation
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashToken(refreshToken);
    const accessToken = generateAccessToken(user._id, user.role);

    await Session.create({
      userId: user._id,
      refreshTokenHash,
      accessTokenHash: hashToken(accessToken),
      deviceInfo: deviceInfo || {},
      ipAddress: ipAddress || "",
      userAgent: userAgent || "",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      lastUsedAt: new Date(),
    });

    const safeUser = buildSafeUser(user);

    return {
      user: safeUser,
      accessToken,
      refreshToken,
    };
  },

  async refreshToken({ refreshToken, deviceInfo, ipAddress, userAgent }) {
    const refreshTokenHash = hashToken(refreshToken);

    const session = await Session.findOne({
      refreshTokenHash,
      isRevoked: false,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      const error = new Error("Invalid or expired refresh token");
      error.statusCode = 401;
      throw error;
    }

    const user = await User.findById(session.userId);
    if (!user || user.status === "suspended") {
      const error = new Error("User not found or suspended");
      error.statusCode = 401;
      throw error;
    }

    // Rotate refresh token
    const newRefreshToken = generateRefreshToken();
    const newRefreshTokenHash = hashToken(newRefreshToken);
    const newAccessToken = generateAccessToken(user._id, user.role);

    // Revoke old session
    session.isRevoked = true;
    await session.save();

    // Create new session
    await Session.create({
      userId: user._id,
      refreshTokenHash: newRefreshTokenHash,
      accessTokenHash: hashToken(newAccessToken),
      deviceInfo: deviceInfo || session.deviceInfo,
      ipAddress: ipAddress || session.ipAddress,
      userAgent: userAgent || session.userAgent,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      lastUsedAt: new Date(),
    });

    const safeUser = buildSafeUser(user);

    return {
      user: safeUser,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  },

  async logout(userId, refreshToken) {
    if (refreshToken) {
      const refreshTokenHash = hashToken(refreshToken);
      await Session.updateOne(
        { userId, refreshTokenHash, isRevoked: false },
        { isRevoked: true }
      );
    }
    return { success: true, message: "Logged out successfully" };
  },

  async logoutAllDevices(userId) {
    await Session.updateMany({ userId, isRevoked: false }, { isRevoked: true });
    return { success: true, message: "Logged out from all devices" };
  },

  async getActiveSessions(userId) {
    const sessions = await Session.find({
      userId,
      isRevoked: false,
      expiresAt: { $gt: new Date() },
    }).select("-refreshTokenHash -accessTokenHash");
    return sessions;
  },

  async revokeSession(userId, sessionId) {
    await Session.findOneAndUpdate({ _id: sessionId, userId }, { isRevoked: true });
    return { success: true, message: "Session revoked" };
  },

  async verifyEmail(token) {
    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: new Date() },
    });

    if (!user) {
      const error = new Error("Invalid or expired email verification token");
      error.statusCode = 400;
      throw error;
    }

    user.emailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpires = null;
    if (user.accountStatus === "pending") {
      user.accountStatus = "approved";
    }
    await user.save();

    return { success: true, message: "Email verified successfully" };
  },

  async forgotPassword({ email }) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return { success: true, message: "If that email exists, a reset OTP has been sent." };
    }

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

    if (!user) {
      const error = new Error("Invalid or expired OTP");
      error.statusCode = 400;
      throw error;
    }

    user.passwordHash = await hashPassword(newPassword);
    user.resetPasswordOtp = null;
    user.resetPasswordExpires = null;

    // Revoke all sessions on password change
    await Session.updateMany({ userId: user._id, isRevoked: false }, { isRevoked: true });

    await user.save();
    return { success: true, message: "Password reset successfully. Please log in again." };
  },

  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    const isMatch = await comparePassword(currentPassword, user.passwordHash);
    if (!isMatch) {
      const error = new Error("Current password is incorrect");
      error.statusCode = 400;
      throw error;
    }

    user.passwordHash = await hashPassword(newPassword);

    // Revoke all sessions on password change
    await Session.updateMany({ userId, isRevoked: false }, { isRevoked: true });

    await user.save();
    return { success: true, message: "Password changed successfully. Please log in again." };
  },

  async getMe(userId) {
    const user = await User.findById(userId).select("-passwordHash");
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }
    return buildSafeUser(user);
  },

  async updateProfile(userId, updates) {
    const allowedFields = [
      "name",
      "username",
      "bio",
      "homeCity",
      "homeCountry",
      "interests",
      "avatarUrl",
      "languages",
      "phone",
      "providerType",
      "businessName",
      "serviceAreas",
      "meetingPoint",
      "workingHours",
      "website",
      "consentToPublishContact",
      "phonePublic",
      "whatsappPublic",
      "emailPublic",
      "preferredLanguage",
    ];
    const filteredUpdates = {};
    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field];
      }
    }

    // Check username uniqueness if being changed
    if (filteredUpdates.username) {
      const existingUsername = await User.findOne({
        username: filteredUpdates.username.toLowerCase(),
        _id: { $ne: userId },
      });
      if (existingUsername) {
        const error = new Error("Username is already taken");
        error.statusCode = 409;
        throw error;
      }
      filteredUpdates.username = filteredUpdates.username.toLowerCase();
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

    return buildSafeUser(user);
  },

  async deactivateAccount(userId) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }
    user.status = "suspended";
    await Session.updateMany({ userId, isRevoked: false }, { isRevoked: true });
    await user.save();
    return { success: true, message: "Account deactivated successfully" };
  },

  async getAdminCount() {
    return User.countDocuments({ role: "admin" });
  },

  async createAdmin({ name, email, password }) {
    const existingAdmin = await User.findOne({ email: email.toLowerCase() });
    if (existingAdmin) {
      const error = new Error("Admin with this email already exists");
      error.statusCode = 409;
      throw error;
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: "admin",
      accountStatus: "approved",
      emailVerified: true,
      status: "active",
    });

    await UserSetting.create({ userId: user._id });

    return buildSafeUser(user);
  },
};
