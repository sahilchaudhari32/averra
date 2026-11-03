import { body, param } from "express-validator";

export const createBookingValidators = [
  body("experienceId")
    .isMongoId()
    .withMessage("Invalid experience ID"),
  body("requestedDate")
    .notEmpty()
    .withMessage("Requested date is required")
    .isISO8601()
    .withMessage("Requested date must be a valid ISO-8601 date")
    .custom((value) => {
      const requested = new Date(value);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      if (requested < now) {
        throw new Error("Requested date cannot be in the past");
      }
      return true;
    }),
  body("partySize")
    .isInt({ min: 1 })
    .withMessage("Party size must be at least 1"),
  body("message")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Message must be at most 500 characters"),
];

export const bookingStatusValidators = [
  param("id").isMongoId().withMessage("Invalid booking ID"),
  body("status")
    .notEmpty()
    .withMessage("Status is required")
    .isIn(["accepted", "rejected"])
    .withMessage("Status must be either 'accepted' or 'rejected'"),
  body("hostResponse")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Host response must be at most 500 characters"),
];

export const bookingIdValidator = [
  param("id").isMongoId().withMessage("Invalid booking ID"),
];
