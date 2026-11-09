import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { conversationController } from "../controllers/conversation.controller.js";

const router = Router();

// Conversations
router.get("/", authenticate, conversationController.getConversations);
router.post("/", authenticate, conversationController.createConversation);
router.get("/:id", authenticate, conversationController.getConversationById);

// Messages
router.get("/:id/messages", authenticate, conversationController.getMessages);
router.post("/:id/messages", authenticate, conversationController.sendMessage);
router.post("/:id/read", authenticate, conversationController.markAsRead);

export default router;
