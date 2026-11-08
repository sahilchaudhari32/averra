import { Router } from "express";
import { providerController } from "../controllers/provider.controller.js";

const router = Router();

router.get("/:id", providerController.getProviderProfile);

export default router;

