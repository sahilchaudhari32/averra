import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { notificationController } from "../controllers/notification.controller.js";

const router = Router();

router.get("/", authenticate, notificationController.getMyNotifications);
router.patch("/read-all", authenticate, notificationController.markAllAsRead);
router.patch("/:id/read", authenticate, notificationController.markAsRead);

export default router;

