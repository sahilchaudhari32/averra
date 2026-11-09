import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { commentController } from "../controllers/comment.controller.js";

const router = Router();

// Get comments for a post
router.get("/posts/:id", commentController.getComments);

// Add comment to a post
router.post("/posts/:id", authenticate, commentController.createComment);

// Update comment
router.patch("/:id", authenticate, commentController.updateComment);

// Delete comment
router.delete("/:id", authenticate, commentController.deleteComment);

// Like/unlike comment or post
router.post("/:id/like", authenticate, commentController.toggleLike);

export default router;
