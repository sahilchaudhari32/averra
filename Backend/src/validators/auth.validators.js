import { body } from "express-validator";

// Valid local insider types: canonical enums and supported legacy/UI aliases
export const CANONICAL_INSIDER_TYPES = [
  "guide",
  "seller",
  "experience_provider",
  "local_explorer",
  "photographer",
  "host",
];

export const ALL_INSIDER_TYPES = [
  ...CANONICAL_INSIDER_TYPES,
  "individual_guide",
  "artisan_craftsperson",
  "culinary_host",
  "local_historian",
];

export const registerValidators = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(),
  body("username")
    .optional({ values: "falsy" })
    .trim()
    .toLowerCase()
    .isLength({ min: 3, max: 50 })
    .withMessage("Username must be between 3 and 50 characters")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Username can only contain letters, numbers, and underscores"),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number"),
  body("role")
    .optional()
    .isIn(["tourist", "insider"])
    .withMessage("Role must be either 'tourist' or 'insider'"),
  body("country").optional({ values: "falsy" }).trim(),
  body("city").optional({ values: "falsy" }).trim(),
  body("localInsiderType")
    .optional({ values: "falsy" })
    .isIn(ALL_INSIDER_TYPES)
    .withMessage(`Invalid local insider type. Must be one of: ${CANONICAL_INSIDER_TYPES.join(", ")}`),
  body("termsAndPrivacy")
    .optional()
    .isBoolean()
    .withMessage("Terms and privacy consent must be true or false"),
];

export const loginValidators = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email or username is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

export const refreshValidators = [
  body("refreshToken").notEmpty().withMessage("Refresh token is required"),
];

export const changePasswordValidators = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword")
    .notEmpty()
    .withMessage("New password is required")
    .isLength({ min: 8 })
    .withMessage("New password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("New password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("New password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("New password must contain at least one number"),
];

export const emailVerificationValidators = [
  body("token").notEmpty().withMessage("Verification token is required"),
];
