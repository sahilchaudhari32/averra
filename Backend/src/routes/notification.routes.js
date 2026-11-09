import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { notificationController } from "../controllers/notification.controller.js";

const router = Router();

router.get("/", authenticate, notificationController.getNotifications);
router.patch("/read-all", authenticate, notificationController.markAllAsRead);
router.patch("/:id/read", authenticate, notificationController.markAsRead);
router.get("/unread-count", authenticate, notificationController.getUnreadCount);

export default router;
