import { body } from "express-validator";

export const reportValidators = [
  body("targetType")
    .notEmpty()
    .withMessage("Target type is required")
    .isIn(["experience", "user"])
    .withMessage("Target type must be 'experience' or 'user'"),
  body("targetId")
    .isMongoId()
    .withMessage("Invalid target ID"),
  body("reason")
    .trim()
    .notEmpty()
    .withMessage("Reason is required"),
  body("details")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Details must be at most 1000 characters"),
];
