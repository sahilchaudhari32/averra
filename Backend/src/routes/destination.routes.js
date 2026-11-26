import { Router } from "express";
import { destinationController } from "../controllers/destination.controller.js";

const router = Router();

// Countries list (derived from destinations + locations)
router.get("/countries", destinationController.getCountries);

// Featured / promo banners by country
router.get("/featured", destinationController.getFeatured);

router.get("/", destinationController.listDestinations);
router.get("/:id", destinationController.getDestinationById);

export default router;

