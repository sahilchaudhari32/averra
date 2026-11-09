import { Router } from "express";
import { registerValidators, loginValidators, refreshValidators } from "../validators/auth.validators.js";
import { validate } from "../middlewares/validate.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/auth.middleware.js";
import { authController } from "../controllers/auth.controller.js";

const router = Router();

// Public registration endpoints
router.post("/register/tourist", registerValidators, validate, authController.registerTourist);
router.post("/register/local", registerValidators, validate, authController.registerLocalInsider);

// Public login
router.post("/login", loginValidators, validate, authController.login);

// Token refresh
router.post("/refresh", refreshValidators, validate, authController.refresh);

// Public password reset
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);
router.post("/verify-email", authController.verifyEmail);

// Protected routes
router.get("/me", authenticate, authController.me);
router.patch("/me", authenticate, authController.updateProfile);
router.post("/change-password", authenticate, authController.changePassword);
router.post("/logout", authenticate, authController.logout);
router.post("/logout-all", authenticate, authController.logoutAll);
router.get("/sessions", authenticate, authController.getActiveSessions);
router.post("/deactivate-account", authenticate, authController.deactivateAccount);

// Admin-only routes
router.post("/admin/seed", authenticate, authorize("admin"), authController.seedAdmin);

export default router;
