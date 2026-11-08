import { Router } from "express";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { reviewController } from "../controllers/review.controller.js";

const router = Router();

router.get("/experience/:experienceId", reviewController.getExperienceReviews);
router.post("/", authenticate, authorize("tourist"), reviewController.addReview);

export default router;

