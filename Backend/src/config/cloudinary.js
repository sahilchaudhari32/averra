import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";
import multer from "multer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const UPLOADS_DIR = path.resolve(__dirname, "../../uploads");

// Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|gif|mp4|mov/;
    const extname = allowedTypes.test(
      (file.originalname || "").toLowerCase().split(".").pop()
    );
    const mimetype = allowedTypes.test(file.mimetype || "");
    if (extname || mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only image and video files are allowed"));
    }
  },
});

const saveLocally = (file, req) => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const extFromName = (file.originalname || "").split(".").pop();
  const extFromMime = (file.mimetype || "").split("/").pop();
  const ext = (extFromName && extFromName.length <= 5 ? extFromName : extFromMime) || "jpg";
  const filename = `${crypto.randomUUID()}.${ext.replace(/[^a-z0-9]/gi, "")}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), file.buffer);
  const host = req?.get?.("host") || `localhost:${process.env.PORT || 5000}`;
  const protocol = req?.protocol || "http";
  const url = `${protocol}://${host}/uploads/${filename}`;
  return { url, publicId: filename, thumbnailUrl: url };
};

export const uploadMediaFile = async (file, req) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const hasRealCloudinary =
    cloudName &&
    apiKey &&
    apiSecret &&
    cloudName !== "averra" &&
    !cloudName.startsWith("your_");

  if (!hasRealCloudinary) {
    return saveLocally(file, req);
  }

  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "averra",
          transformation: [{ width: 1200, height: 1200, crop: "limit", quality: "auto" }],
        },
        (err, res) => (err ? reject(err) : resolve(res))
      );
      stream.end(file.buffer);
    });
    return {
      url: result.secure_url || result.url,
      publicId: result.public_id,
      thumbnailUrl: result.secure_url || result.url,
    };
  } catch (err) {
    console.warn("Cloudinary upload failed, falling back to local storage:", err.message);
    return saveLocally(file, req);
  }
};

export { cloudinary, upload };

export const deleteFromCloudinary = async (publicId) => {
  try {
    const localPath = path.join(UPLOADS_DIR, path.basename(publicId));
    if (fs.existsSync(localPath)) {
      fs.unlinkSync(localPath);
      return;
    }
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Media delete error:", error.message);
  }
};
