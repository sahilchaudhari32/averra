import { body, param, query } from "express-validator";

const ALLOWED_CATEGORIES = [
  "culture",
  "food",
  "adventure",
  "workshop",
  "neighbourhood",
  "wellness",
  "nightlife",
  "other",
];

export const createExperienceValidators = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 3, max: 200 })
    .withMessage("Title must be between 3 and 200 characters"),
  body("summary")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Summary must be at most 300 characters"),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required")
    .isLength({ min: 10 })
    .withMessage("Description must be at least 10 characters"),
  body("category")
    .notEmpty()
    .withMessage("Category is required")
    .isIn(ALLOWED_CATEGORIES)
    .withMessage(`Category must be one of: ${ALLOWED_CATEGORIES.join(", ")}`),
  body("city")
    .trim()
    .notEmpty()
    .withMessage("City is required"),
  body("neighbourhood")
    .optional()
    .trim(),
  body("approximateAddress")
    .optional()
    .trim(),
  body("price")
    .isNumeric()
    .withMessage("Price must be a number")
    .isFloat({ min: 0 })
    .withMessage("Price must be non-negative"),
  body("currency")
    .optional()
    .trim()
    .isLength({ min: 3, max: 3 })
    .withMessage("Currency must be a 3-letter code"),
  body("durationMinutes")
    .isInt({ min: 1 })
    .withMessage("Duration must be a positive integer (minutes)"),
  body("minGroupSize")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Minimum group size must be at least 1"),
  body("maxGroupSize")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Maximum group size must be at least 1"),
  body("images")
    .optional()
    .isArray()
    .withMessage("Images must be an array"),
  body("inclusions")
    .optional()
    .isArray()
    .withMessage("Inclusions must be an array"),
  body("requirements")
    .optional()
    .isArray()
    .withMessage("Requirements must be an array"),
];

export const updateExperienceValidators = [
  param("id").isMongoId().withMessage("Invalid experience ID"),
  body("title")
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage("Title must be between 3 and 200 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ min: 10 })
    .withMessage("Description must be at least 10 characters"),
  body("category")
    .optional()
    .isIn(ALLOWED_CATEGORIES)
    .withMessage(`Category must be one of: ${ALLOWED_CATEGORIES.join(", ")}`),
  body("price")
    .optional()
    .isNumeric()
    .withMessage("Price must be a number")
    .isFloat({ min: 0 })
    .withMessage("Price must be non-negative"),
  body("durationMinutes")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Duration must be a positive integer"),
  body("status")
    .optional()
    .isIn(["pending", "approved", "rejected", "inactive"])
    .withMessage("Invalid status"),
];

export const experienceIdValidator = [
  param("id").isMongoId().withMessage("Invalid experience ID"),
];

export const experiencesListValidators = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
  query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("Limit must be between 1 and 50"),
  query("sort").optional().isIn(["newest", "price_asc", "price_desc", "duration_asc", "duration_desc"]),
  query("q").optional().trim(),
  query("city").optional().trim(),
  query("category").optional().isIn(ALLOWED_CATEGORIES),
  query("priceMin").optional().isFloat({ min: 0 }),
  query("priceMax").optional().isFloat({ min: 0 }),
  query("durationMin").optional().isInt({ min: 1 }),
  query("durationMax").optional().isInt({ min: 1 }),
];
