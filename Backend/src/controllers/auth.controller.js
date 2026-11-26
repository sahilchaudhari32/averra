import { authService } from "../services/auth.service.js";

export const authController = {
  async registerTourist(req, res, next) {
    try {
      const result = await authService.registerTourist(req.body);
      return res.status(201).json({
        success: true,
        message: result.message,
        data: {
          user: result.user,
          accessToken: result.accessToken,
          token: result.accessToken,
          refreshToken: result.refreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async registerLocalInsider(req, res, next) {
    try {
      const result = await authService.registerLocalInsider(req.body);
      return res.status(201).json({
        success: true,
        message: result.message,
        data: {
          user: result.user,
          accessToken: result.accessToken,
          token: result.accessToken,
          refreshToken: result.refreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async login(req, res, next) {
    try {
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
        data: {
          user: result.user,
          accessToken: result.accessToken,
          token: result.accessToken,
          refreshToken: result.refreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async refresh(req, res, next) {
    try {
      const result = await authService.refreshToken({
        refreshToken: req.body.refreshToken,
        deviceInfo: req.body.deviceInfo,
        ipAddress: req.ip,
        userAgent: req.get("User-Agent"),
      });
      return res.status(200).json({
        success: true,
        message: "Token refreshed",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async logout(req, res, next) {
    try {
      await authService.logout(req.user.userId, req.body?.refreshToken);
      return res.status(200).json({
        success: true,
        message: "Logged out successfully",
      });
    } catch (error) {
      next(error);
    }
  },

  async logoutAll(req, res, next) {
    try {
      await authService.logoutAllDevices(req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Logged out from all devices",
      });
    } catch (error) {
      next(error);
    }
  },

  async getActiveSessions(req, res, next) {
    try {
      const sessions = await authService.getActiveSessions(req.user.userId);
      return res.status(200).json({
        success: true,
        data: { sessions },
      });
    } catch (error) {
      next(error);
    }
  },

  async revokeSession(req, res, next) {
    try {
      await authService.revokeSession(req.user.userId, req.params.sessionId);
      return res.status(200).json({
        success: true,
        message: "Session revoked",
      });
    } catch (error) {
      next(error);
    }
  },

  async me(req, res, next) {
    try {
      const user = await authService.getMe(req.user.userId);
      return res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  },

  async updateProfile(req, res, next) {
    try {
      const user = await authService.updateProfile(req.user.userId, req.body);
      return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  },

  async forgotPassword(req, res, next) {
    try {
      const result = await authService.forgotPassword({ email: req.body.email });
      return res.status(200).json({
        success: true,
        message: result.message,
        otpDemoPreview: result.otpDemoPreview,
      });
    } catch (error) {
      next(error);
    }
  },

  async resetPassword(req, res, next) {
    try {
      await authService.resetPassword({
        email: req.body.email,
        otp: req.body.otp,
        newPassword: req.body.newPassword,
      });
      return res.status(200).json({
        success: true,
        message: "Password reset successful",
      });
    } catch (error) {
      next(error);
    }
  },

  async changePassword(req, res, next) {
    try {
      await authService.changePassword(
        req.user.userId,
        req.body.currentPassword,
        req.body.newPassword
      );
      return res.status(200).json({
        success: true,
        message: "Password changed successfully",
      });
    } catch (error) {
      next(error);
    }
  },

  async verifyEmail(req, res, next) {
    try {
      await authService.verifyEmail(req.body.token);
      return res.status(200).json({
        success: true,
        message: "Email verified successfully",
      });
    } catch (error) {
      next(error);
    }
  },

  async deactivateAccount(req, res, next) {
    try {
      await authService.deactivateAccount(req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Account deactivated successfully",
      });
    } catch (error) {
      next(error);
    }
  },

  async seedAdmin(req, res, next) {
    try {
      // Only allow seeding if no admin exists, or force with admin key
      const existingAdmin = await authService.getAdminCount();
      if (existingAdmin > 0 && req.body.force !== true) {
        return res.status(403).json({
          success: false,
          message: "Admin already exists. Use force=true to reseed.",
        });
      }

      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: "Name, email, and password are required",
        });
      }

      const admin = await authService.createAdmin({ name, email, password });
      return res.status(201).json({
        success: true,
        message: "Admin account seeded successfully",
        data: { user: admin },
      });
    } catch (error) {
      next(error);
    }
  },
};
