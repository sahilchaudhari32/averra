import { Router } from "express";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { postController } from "../controllers/post.controller.js";

const router = Router();

// Create post (authenticated users)
router.post("/", authenticate, postController.createPost);

// Get posts (public with filters)
router.get("/", postController.getPosts);

// Nearby posts (geospatial) - must be before /:id
router.get("/nearby", postController.getNearbyPosts);

// Search posts - must be before /:id
router.get("/search", postController.searchPosts);

// Get single post
router.get("/:id", postController.getPostById);

// Update post (owner only)
router.patch("/:id", authenticate, postController.updatePost);

// Delete post (owner only)
router.delete("/:id", authenticate, postController.deletePost);

// Like/unlike post
router.post("/:id/like", authenticate, postController.toggleLike);

export default router;
