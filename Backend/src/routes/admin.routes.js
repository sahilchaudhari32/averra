import { Router } from "express";
import { validate } from "../middlewares/validate.middleware.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { adminController } from "../controllers/admin.controller.js";

const router = Router();

// Admin routes
router.get(
  "/stats",
  authenticate,
  authorize("admin"),
  adminController.getDashboardStats
);

router.get(
  "/experiences",
  authenticate,
  authorize("admin"),
  adminController.moderationQueue
);

router.patch(
  "/experiences/:id/moderation",
  authenticate,
  authorize("admin"),
  adminController.moderateExperience
);

router.get(
  "/users",
  authenticate,
  authorize("admin"),
  adminController.listUsers
);

router.patch(
  "/users/:id/status",
  authenticate,
  authorize("admin"),
  adminController.updateUserStatus
);

router.get(
  "/reports",
  authenticate,
  authorize("admin"),
  adminController.listReports
);

router.patch(
  "/reports/:id/status",
  authenticate,
  authorize("admin"),
  adminController.updateReportStatus
);

export default router;
