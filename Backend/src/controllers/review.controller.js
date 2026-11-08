import Review from "../models/review.model.js";
import Experience from "../models/experience.model.js";
import Booking from "../models/booking.model.js";

export const reviewController = {
  async getExperienceReviews(req, res, next) {
    try {
      const { experienceId } = req.params;
      const reviews = await Review.find({
        experienceId,
        status: "approved",
      }).sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        message: reviews.length > 0 ? "Reviews retrieved" : "No reviews yet.",
        data: reviews,
      });
    } catch (error) {
      next(error);
    }
  },

  async addReview(req, res, next) {
    try {
      const { experienceId, rating, reviewText } = req.body;
      const touristId = req.user.userId;

      // Verify that tourist actually had a completed or accepted booking for this experience
      const hasBooking = await Booking.findOne({
        touristId,
        experienceId,
        status: { $in: ["accepted", "completed"] },
      });

      if (!hasBooking) {
        return res.status(403).json({
          success: false,
          message: "Only tourists with a verified booking can submit a review.",
        });
      }

      const review = await Review.create({
        experienceId,
        touristId,
        reviewerDisplayName: req.user.name,
        rating: Number(rating),
        reviewText,
        status: "approved",
        isDemo: false,
      });

      // Update experience ratingAverage and ratingCount
      const allReviews = await Review.find({ experienceId, status: "approved" });
      const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

      await Experience.findByIdAndUpdate(experienceId, {
        $set: {
          ratingAverage: Math.round(avg * 10) / 10,
          ratingCount: allReviews.length,
        },
      });

      return res.status(201).json({
        success: true,
        message: "Review submitted successfully",
        data: { review },
      });
    } catch (error) {
      next(error);
    }
  },
};

