import { Router } from "express";
import userRoutes from "./user.routes.js";
import authRoutes from "./auth.routes.js";
import experienceRoutes from "./experience.routes.js";
import favouriteRoutes from "./favourite.routes.js";
import adminRoutes from "./admin.routes.js";
import destinationRoutes from "./destination.routes.js";
import locationRoutes from "./location.routes.js";
import guidebookRoutes from "./guidebook.routes.js";
import notificationRoutes from "./notification.routes.js";
import providerRoutes from "./provider.routes.js";
import reviewRoutes from "./review.routes.js";
import infoRoutes from "./info.routes.js";
import postRoutes from "./post.routes.js";
import followRoutes from "./follow.routes.js";
import collectionRoutes from "./collection.routes.js";
import conversationRoutes from "./conversation.routes.js";
import sessionRoutes from "./session.routes.js";
import mediaRoutes from "./media.routes.js";

const router = Router();

router.get("/health", (req, res) => {
  res.status(200).json({ success: true, message: "AVERRA API is running", version: "1.0.0" });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/posts", postRoutes);
router.use("/follows", followRoutes);
router.use("/collections", collectionRoutes);
router.use("/conversations", conversationRoutes);
router.use("/sessions", sessionRoutes);
router.use("/media", mediaRoutes);
router.use("/experiences", experienceRoutes);
router.use("/destinations", destinationRoutes);
router.use("/locations", locationRoutes);
router.use("/guidebooks", guidebookRoutes);
router.use("/notifications", notificationRoutes);
router.use("/providers", providerRoutes);
router.use("/reviews", reviewRoutes);
router.use("/info", infoRoutes);
router.use("/", infoRoutes);
router.use("/favourites", favouriteRoutes);
router.use("/admin", adminRoutes);

export default router;
