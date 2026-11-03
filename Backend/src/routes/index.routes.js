import { Router } from "express";
import userRoutes from "./user.routes.js";
import authRoutes from "./auth.routes.js";
import experienceRoutes from "./experience.routes.js";
import bookingRoutes from "./booking.routes.js";
import itineraryRoutes from "./itinerary.routes.js";
import favouriteRoutes from "./favourite.routes.js";
import reportRoutes from "./report.routes.js";
import adminRoutes from "./admin.routes.js";

const router = Router();

router.get("/health", (req, res) => {
  res.status(200).json({ success: true, message: "LocalLens API is running" });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/experiences", experienceRoutes);
router.use("/bookings", bookingRoutes);
router.use("/itineraries", itineraryRoutes);
router.use("/favourites", favouriteRoutes);
router.use("/reports", reportRoutes);
router.use("/admin", adminRoutes);

export default router;
