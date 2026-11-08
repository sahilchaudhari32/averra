import { Router } from "express";
import { registerValidators, loginValidators } from "../validators/auth.validators.js";
import { validate } from "../middlewares/validate.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/auth.middleware.js";
import { authController } from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", registerValidators, validate, authController.register);
router.post("/login", loginValidators, validate, authController.login);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);
router.get("/me", authenticate, authController.me);
router.post("/logout", authenticate, authController.logout);
router.patch("/me", authenticate, authController.updateProfile);

export default router;
