import { Router } from "express";
import {
  createBookingValidators,
  bookingStatusValidators,
  bookingIdValidator,
} from "../validators/booking.validators.js";
import { validate } from "../middlewares/validate.middleware.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { bookingController } from "../controllers/booking.controller.js";

const router = Router();

// Tourist routes
router.post(
  "/",
  authenticate,
  authorize("tourist"),
  createBookingValidators,
  validate,
  bookingController.create
);

router.get(
  "/mine",
  authenticate,
  authorize("tourist"),
  bookingController.getMine
);

// Insider routes
router.get(
  "/host",
  authenticate,
  authorize("insider", "admin"),
  bookingController.getHostBookings
);

// Owner / Admin routes
router.patch(
  "/:id/status",
  authenticate,
  authorize("insider", "admin"),
  bookingIdValidator,
  bookingStatusValidators,
  validate,
  bookingController.updateStatus
);

router.patch(
  "/:id/cancel",
  authenticate,
  authorize("tourist"),
  bookingIdValidator,
  validate,
  bookingController.cancel
);

// Admin all bookings
router.get(
  "/all",
  authenticate,
  authorize("admin"),
  bookingController.getAll
);

export default router;
