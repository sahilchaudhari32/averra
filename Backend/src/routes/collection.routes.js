import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { collectionController } from "../controllers/collection.controller.js";

const router = Router();

// Collection CRUD
router.post("/", authenticate, collectionController.createCollection);
router.get("/", authenticate, collectionController.getCollections);
router.get("/:id", authenticate, collectionController.getCollectionById);
router.patch("/:id", authenticate, collectionController.updateCollection);
router.delete("/:id", authenticate, collectionController.deleteCollection);

// Bookmarks
router.post("/bookmark", authenticate, collectionController.toggleBookmark);
router.get("/:id/bookmarks", authenticate, collectionController.getBookmarks);

export default router;
