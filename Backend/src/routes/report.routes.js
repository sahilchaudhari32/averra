import { Router } from "express";
import { validate } from "../middlewares/validate.middleware.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { reportValidators } from "../validators/report.validators.js";
import { reportController } from "../controllers/report.controller.js";

const router = Router();

// Authenticated routes
router.post(
  "/",
  authenticate,
  reportValidators,
  validate,
  reportController.create
);

export default router;
