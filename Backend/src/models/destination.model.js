import mongoose from "mongoose";

const destinationSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    locationId: {
      type: String,
      trim: true,
      default: "",
    },
    countryCode: {
      type: String,
      trim: true,
      default: "",
    },
    countryName: {
      type: String,
      trim: true,
      default: "",
    },
    shortDescription: {
      type: String,
      trim: true,
      default: "",
    },
    fullDescription: {
      type: String,
      trim: true,
      default: "",
    },
    heroImage: {
      type: String,
      trim: true,
      default: "",
    },
    bestTimeToVisit: {
      type: String,
      trim: true,
      default: "",
    },
    featured: {
      type: Boolean,
      default: true,
    },
    source: {
      type: String,
      default: "AVERRA Curated",
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

destinationSchema.index({ name: 1 });
destinationSchema.index({ isDemo: 1 });

const Destination = mongoose.model("Destination", destinationSchema);

export default Destination;

