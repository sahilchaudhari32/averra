import Review from "../models/review.model.js";
import PostReview from "../models/postReview.model.js";
import Post from "../models/post.model.js";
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

  // === Post Reviews ===
  async getPostReviews(req, res, next) {
    try {
      const { postId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      const [reviews, total] = await Promise.all([
        PostReview.find({ postId, status: "approved" })
          .populate("reviewerId", "name username avatarUrl")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        PostReview.countDocuments({ postId, status: "approved" }),
      ]);

      // Rating breakdown
      const allReviews = await PostReview.find({ postId, status: "approved" });
      const ratingBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      let ratingSum = 0;
      allReviews.forEach((r) => {
        ratingBreakdown[r.rating] = (ratingBreakdown[r.rating] || 0) + 1;
        ratingSum += r.rating;
      });
      const ratingAverage = allReviews.length > 0 ? Math.round((ratingSum / allReviews.length) * 10) / 10 : 0;

      return res.status(200).json({
        success: true,
        data: {
          reviews,
          total,
          totalPages: Math.ceil(total / limit),
          page,
          ratingAverage,
          reviewCount: allReviews.length,
          ratingBreakdown,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async addPostReview(req, res, next) {
    try {
      const { postId } = req.params;
      const { rating, reviewText } = req.body;
      const reviewerId = req.user.userId;

      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, message: "Rating must be between 1 and 5." });
      }
      if (!reviewText || reviewText.trim().length < 5) {
        return res.status(400).json({ success: false, message: "Review text must be at least 5 characters." });
      }

      const post = await Post.findById(postId);
      if (!post) {
        return res.status(404).json({ success: false, message: "Post not found." });
      }

      // Prevent self-review
      if (post.authorId.toString() === reviewerId) {
        return res.status(403).json({ success: false, message: "You cannot review your own post." });
      }

      // Check one review per user per post
      const existing = await PostReview.findOne({ postId, reviewerId });
      if (existing) {
        return res.status(409).json({ success: false, message: "You have already reviewed this post." });
      }

      const review = await PostReview.create({
        postId,
        reviewerId,
        rating: Number(rating),
        reviewText: reviewText.trim(),
        status: "approved",
      });

      // Update post aggregate rating
      const allReviews = await PostReview.find({ postId, status: "approved" });
      const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
      await Post.findByIdAndUpdate(postId, {
        $set: {
          ratingAverage: Math.round(avg * 10) / 10,
          reviewCount: allReviews.length,
        },
      });

      await review.populate("reviewerId", "name username avatarUrl");

      return res.status(201).json({
        success: true,
        message: "Review submitted.",
        data: { review },
      });
    } catch (error) {
      next(error);
    }
  },
};
