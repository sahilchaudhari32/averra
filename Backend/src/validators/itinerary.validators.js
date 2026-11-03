import { body, param } from "express-validator";

export const createItineraryValidators = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Itinerary name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Itinerary name must be between 2 and 100 characters"),
  body("city")
    .optional()
    .trim(),
  body("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid ISO-8601 date"),
  body("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid ISO-8601 date"),
  body("items")
    .optional()
    .isArray()
    .withMessage("Items must be an array"),
];

export const updateItineraryValidators = [
  param("id").isMongoId().withMessage("Invalid itinerary ID"),
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Itinerary name must be between 2 and 100 characters"),
  body("city")
    .optional()
    .trim(),
  body("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid ISO-8601 date"),
  body("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid ISO-8601 date"),
  body("items")
    .optional()
    .isArray()
    .withMessage("Items must be an array"),
];

export const itineraryIdValidator = [
  param("id").isMongoId().withMessage("Invalid itinerary ID"),
];
