import { body } from "express-validator";

export const updateProfileValidators = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Bio must be at most 500 characters"),
  body("homeCity")
    .optional()
    .trim(),
  body("interests")
    .optional()
    .isArray()
    .withMessage("Interests must be an array"),
];
