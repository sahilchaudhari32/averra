import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import Session from "../models/session.model.js";

const getJwtSecret = () => process.env.JWT_ACCESS_SECRET || "replace_with_a_long_random_secret_in_production";
const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || "15m";

export const ALLOWED_PROFILE_FIELDS = [
  "name", "username", "bio", "homeCity", "homeCountry", "interests", "avatarUrl",
  "languages", "phone", "providerType", "businessName", "serviceAreas", "meetingPoint",
  "workingHours", "website", "consentToPublishContact", "phonePublic", "whatsappPublic",
  "emailPublic", "preferredLanguage",
];

export const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const comparePassword = (plainPassword, hash) => bcrypt.compare(plainPassword, hash);

export const generateAccessToken = (userId, role) =>
  jwt.sign({ userId, role, type: "access" }, getJwtSecret(), { expiresIn: JWT_ACCESS_EXPIRES_IN });

export const generateRefreshToken = () => crypto.randomBytes(40).toString("hex");

export const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

export const buildSafeUser = (user) => ({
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
});

export const createUserSession = async (user, meta = {}) => {
  const refreshToken = generateRefreshToken();
  const accessToken = generateAccessToken(user._id, user.role);

  await Session.create({
    userId: user._id,
    refreshTokenHash: hashToken(refreshToken),
    accessTokenHash: hashToken(accessToken),
    deviceInfo: meta.deviceInfo || {},
    ipAddress: meta.ipAddress || "",
    userAgent: meta.userAgent || "",
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    lastUsedAt: new Date(),
  });

  return { accessToken, refreshToken };
};
