import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { followController } from "../controllers/follow.controller.js";

const router = Router();

// Follow/unfollow user
router.post("/:id/follow", authenticate, followController.followUser);
router.delete("/:id/follow", authenticate, followController.unfollowUser);

// Get followers/following
router.get("/:id/followers", followController.getFollowers);
router.get("/:id/following", followController.getFollowing);

// Get follower/following counts
router.get("/:id/counts", followController.getCounts);

// Check if following
router.get("/:id/is-following", authenticate, followController.isFollowing);

export default router;
