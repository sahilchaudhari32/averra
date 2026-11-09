import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { locationController } from "../controllers/location.controller.js";

const router = Router();

// Create location (authenticated)
router.post("/", authenticate, locationController.createLocation);

// Get locations (public with filters)
router.get("/", locationController.getLocations);

// Search locations (public) - must come before /:id
router.get("/search", locationController.searchLocations);

// Get location by ID (public)
router.get("/:id", locationController.getLocationById);

// Get pending locations (admin)
router.get("/pending", authenticate, locationController.getPendingLocations);

// Moderate location (admin)
router.patch("/:id/moderate", authenticate, locationController.moderateLocation);

export default router;
