import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { reviewController } from "../controllers/review.controller.js";

const router = Router();

// Legacy experience reviews
router.get("/experience/:experienceId", reviewController.getExperienceReviews);

// Post reviews (new)
router.get("/post/:postId", reviewController.getPostReviews);
router.post("/post/:postId", authenticate, reviewController.addPostReview);

// Legacy experience review (keep tourist restriction)
router.post("/", authenticate, reviewController.addReview);

export default router;
