import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    geonameId: {
      type: Number,
      default: null,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    asciiName: {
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
    admin1Code: {
      type: String,
      trim: true,
      default: "",
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },
    population: {
      type: Number,
      default: 0,
    },
    timezone: {
      type: String,
      trim: true,
      default: "",
    },
    source: {
      type: String,
      default: "GeoNames",
    },
    license: {
      type: String,
      default: "CC BY 4.0",
    },
    attribution: {
      type: String,
      default: "Data from GeoNames, CC BY 4.0",
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

locationSchema.index({ name: "text", asciiName: "text", countryName: "text" });
locationSchema.index({ name: 1, countryCode: 1 });
locationSchema.index({ population: -1 });

const Location = mongoose.model("Location", locationSchema);

export default Location;

