import { authService } from "../services/auth.service.js";
import asyncHandler from "../utils/asyncHandler.js";

const formatAuthPayload = (result) => ({
  user: result.user,
  accessToken: result.accessToken,
  token: result.accessToken,
  refreshToken: result.refreshToken,
});

export const authController = {
  registerTourist: asyncHandler(async (req, res) => {
    const result = await authService.registerTourist(req.body);
    return res.status(201).json({
      success: true,
      message: result.message,
      data: formatAuthPayload(result),
    });
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login({
      email: req.body.email,
      password: req.body.password,
      deviceInfo: req.body.deviceInfo,
      ipAddress: req.ip,
      userAgent: req.get("User-Agent"),
    });
    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      data: formatAuthPayload(result),
    });
  }),

  refresh: asyncHandler(async (req, res) => {
    const result = await authService.refreshToken({
      refreshToken: req.body.refreshToken,
      deviceInfo: req.body.deviceInfo,
      ipAddress: req.ip,
      userAgent: req.get("User-Agent"),
    });
    return res.status(200).json({ success: true, message: "Token refreshed", data: result });
  }),

  logout: asyncHandler(async (req, res) => {
    await authService.logout(req.user.userId, req.body?.refreshToken);
    return res.status(200).json({ success: true, message: "Logged out successfully" });
  }),

  logoutAll: asyncHandler(async (req, res) => {
    await authService.logoutAllDevices(req.user.userId);
    return res.status(200).json({ success: true, message: "Logged out from all devices" });
  }),

  getActiveSessions: asyncHandler(async (req, res) => {
    const sessions = await authService.getActiveSessions(req.user.userId);
    return res.status(200).json({ success: true, data: { sessions } });
  }),

  revokeSession: asyncHandler(async (req, res) => {
    await authService.revokeSession(req.user.userId, req.params.sessionId);
    return res.status(200).json({ success: true, message: "Session revoked" });
  }),

  me: asyncHandler(async (req, res) => {
    const user = await authService.getMe(req.user.userId);
    return res.status(200).json({ success: true, data: { user } });
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const user = await authService.updateProfile(req.user.userId, req.body);
    return res.status(200).json({ success: true, message: "Profile updated successfully", data: { user } });
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    const result = await authService.forgotPassword({ email: req.body.email });
    return res.status(200).json({
      success: true,
      message: result.message,
      otpDemoPreview: result.otpDemoPreview,
    });
  }),

  resetPassword: asyncHandler(async (req, res) => {
    await authService.resetPassword({
      email: req.body.email,
      otp: req.body.otp,
      newPassword: req.body.newPassword,
    });
    return res.status(200).json({ success: true, message: "Password reset successful" });
  }),

  changePassword: asyncHandler(async (req, res) => {
    await authService.changePassword(req.user.userId, req.body.currentPassword, req.body.newPassword);
    return res.status(200).json({ success: true, message: "Password changed successfully" });
  }),

  verifyEmail: asyncHandler(async (req, res) => {
    await authService.verifyEmail(req.body.token);
    return res.status(200).json({ success: true, message: "Email verified successfully" });
  }),

  deactivateAccount: asyncHandler(async (req, res) => {
    await authService.deactivateAccount(req.user.userId);
    return res.status(200).json({ success: true, message: "Account deactivated successfully" });
  }),

  seedAdmin: asyncHandler(async (req, res) => {
    const existingAdmin = await authService.getAdminCount();
    if (existingAdmin > 0 && req.body.force !== true) {
      return res.status(403).json({ success: false, message: "Admin already exists. Use force=true to reseed." });
    }
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email, and password are required" });
    }
    const admin = await authService.createAdmin({ name, email, password });
    return res.status(201).json({ success: true, message: "Admin account seeded successfully", data: { user: admin } });
  }),
};
