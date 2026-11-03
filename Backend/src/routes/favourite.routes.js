import { Router } from "express";
import { validate } from "../middlewares/validate.middleware.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { favouriteController } from "../controllers/favourite.controller.js";

const router = Router();

// Tourist routes
router.get(
  "/",
  authenticate,
  authorize("tourist"),
  favouriteController.list
);

router.post(
  "/:experienceId",
  authenticate,
  authorize("tourist"),
  favouriteController.add
);

router.delete(
  "/:experienceId",
  authenticate,
  authorize("tourist"),
  favouriteController.remove
);

export default router;
