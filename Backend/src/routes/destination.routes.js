import { Router } from "express";
import { destinationController } from "../controllers/destination.controller.js";

const router = Router();

router.get("/", destinationController.listDestinations);
router.get("/:id", destinationController.getDestinationById);

export default router;

