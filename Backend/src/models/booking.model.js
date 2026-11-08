import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    touristId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Tourist is required"],
    },
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Host is required"],
    },
    experienceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Experience",
      required: [true, "Experience is required"],
    },
    requestedDate: {
      type: Date,
      required: [true, "Requested date is required"],
    },
    partySize: {
      type: Number,
      required: [true, "Party size is required"],
      min: [1, "Party size must be at least 1"],
    },
    message: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
    totalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      default: "USD",
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "cancelled", "completed"],
      default: "pending",
    },
    hostResponse: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
  },
  { timestamps: true }
);

bookingSchema.index({ hostId: 1, status: 1, requestedDate: 1 });
bookingSchema.index({ touristId: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
