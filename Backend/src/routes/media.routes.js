import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { upload } from "../config/cloudinary.js";
import { deleteFromCloudinary } from "../config/cloudinary.js";

const router = Router();

// Single image upload
router.post("/image", authenticate, upload.single("image"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image file provided",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      data: {
        url: req.file.path,
        publicId: req.file.filename,
        thumbnailUrl: req.file.path, // Cloudinary handles transformations on-the-fly
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Upload failed",
    });
  }
});

// Multiple images upload
router.post("/images", authenticate, upload.array("images", 10), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No image files provided",
      });
    }

    const uploadedFiles = req.files.map((file) => ({
      url: file.path,
      publicId: file.filename,
      thumbnailUrl: file.path,
    }));

    return res.status(200).json({
      success: true,
      message: "Images uploaded successfully",
      data: { files: uploadedFiles },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Upload failed",
    });
  }
});

// Delete image
router.delete("/image/:publicId", authenticate, async (req, res) => {
  try {
    await deleteFromCloudinary(req.params.publicId);
    return res.status(200).json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Delete failed",
    });
  }
});

export default router;
