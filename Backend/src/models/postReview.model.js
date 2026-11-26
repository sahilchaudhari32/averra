import mongoose from "mongoose";

const postReviewSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: true,
      index: true,
    },
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    reviewText: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["approved", "pending", "rejected"],
      default: "approved",
    },
  },
  { timestamps: true }
);

postReviewSchema.index({ postId: 1, reviewerId: 1 }, { unique: true });
postReviewSchema.index({ postId: 1, createdAt: -1 });

const PostReview = mongoose.model("PostReview", postReviewSchema);

export default PostReview;
