import { Router } from "express";
import {
  createItineraryValidators,
  updateItineraryValidators,
  itineraryIdValidator,
} from "../validators/itinerary.validators.js";
import { validate } from "../middlewares/validate.middleware.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { itineraryController } from "../controllers/itinerary.controller.js";

const router = Router();

// Tourist routes
router.get(
  "/",
  authenticate,
  authorize("tourist"),
  itineraryController.list
);

router.post(
  "/",
  authenticate,
  authorize("tourist"),
  createItineraryValidators,
  validate,
  itineraryController.create
);

router.get(
  "/:id",
  authenticate,
  authorize("tourist"),
  itineraryIdValidator,
  validate,
  itineraryController.getById
);

router.patch(
  "/:id",
  authenticate,
  authorize("tourist"),
  itineraryIdValidator,
  updateItineraryValidators,
  validate,
  itineraryController.update
);

router.delete(
  "/:id",
  authenticate,
  authorize("tourist"),
  itineraryIdValidator,
  validate,
  itineraryController.delete
);

export default router;
