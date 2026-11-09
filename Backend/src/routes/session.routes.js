import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authController } from "../controllers/auth.controller.js";

const router = Router();

// Session management (all require authentication)
router.get("/", authenticate, authController.getActiveSessions);
router.delete("/:sessionId", authenticate, authController.revokeSession);

export default router;
