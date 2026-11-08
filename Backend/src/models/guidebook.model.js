import mongoose from "mongoose";

const guidebookSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    destinationId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      trim: true,
      default: "AVERRA Local Experts",
    },
    version: {
      type: String,
      trim: true,
      default: "1.0",
    },
    sections: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },
        content: {
          type: String,
          required: true,
          trim: true,
        },
      },
    ],
    source: {
      type: String,
      default: "AVERRA Verified Guide",
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Guidebook = mongoose.model("Guidebook", guidebookSchema);

export default Guidebook;

