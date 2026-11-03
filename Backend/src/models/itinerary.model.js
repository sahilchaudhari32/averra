import mongoose from "mongoose";

const itineraryItemSchema = new mongoose.Schema(
  {
    experienceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Experience",
      required: [true, "Experience is required"],
    },
    date: {
      type: Date,
    },
    dayIndex: {
      type: Number,
      min: 0,
    },
    order: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { _id: false }
);

const itinerarySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    name: {
      type: String,
      required: [true, "Itinerary name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    city: {
      type: String,
      trim: true,
      default: "",
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    items: [itineraryItemSchema],
  },
  { timestamps: true }
);

itinerarySchema.index({ userId: 1 });

const Itinerary = mongoose.model("Itinerary", itinerarySchema);

export default Itinerary;
