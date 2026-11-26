import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { upload, uploadMediaFile, deleteFromCloudinary } from "../config/cloudinary.js";

const router = Router();

// Single image upload
router.post("/image", authenticate, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image file provided",
      });
    }

    const uploaded = await uploadMediaFile(req.file, req);

    return res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      data: uploaded,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Upload failed",
    });
  }
});

// Multiple images upload
router.post("/images", authenticate, upload.array("images", 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No image files provided",
      });
    }

    const uploadedFiles = await Promise.all(
      req.files.map((file) => uploadMediaFile(file, req))
    );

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
