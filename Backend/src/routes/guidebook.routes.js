import { Router } from "express";
import { guidebookController } from "../controllers/guidebook.controller.js";

const router = Router();

router.get("/", guidebookController.getGuidebooks);
router.get("/:id", guidebookController.getById);

export default router;

