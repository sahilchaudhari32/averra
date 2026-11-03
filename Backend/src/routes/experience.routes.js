import { Router } from "express";
import {
  createExperienceValidators,
  updateExperienceValidators,
  experienceIdValidator,
  experiencesListValidators,
} from "../validators/experience.validators.js";
import { validate } from "../middlewares/validate.middleware.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { experienceController } from "../controllers/experience.controller.js";

const router = Router();

// Public routes
router.get("/", experiencesListValidators, validate, experienceController.list);
router.get("/:id", experienceIdValidator, validate, experienceController.getById);

// Insider routes
router.post(
  "/",
  authenticate,
  authorize("insider", "admin"),
  createExperienceValidators,
  validate,
  experienceController.create
);

router.get(
  "/hosts/me/experiences",
  authenticate,
  authorize("insider", "admin"),
  experienceController.getHostExperiences
);

// Owner / Admin routes
router.patch(
  "/:id",
  authenticate,
  authorize("insider", "admin"),
  experienceIdValidator,
  updateExperienceValidators,
  validate,
  experienceController.update
);

export default router;
