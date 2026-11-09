import { conversationService } from "../services/conversation.service.js";

export const conversationController = {
  async getConversations(req, res, next) {
    try {
      const result = await conversationService.getConversations({
        userId: req.user.userId,
        page: req.query.page,
        limit: req.query.limit,
      });
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async createConversation(req, res, next) {
    try {
      const { participantIds } = req.body;
      const conversation = await conversationService.createConversation({
        participantIds,
        currentUserId: req.user.userId,
      });
      return res.status(201).json({
        success: true,
        message: "Conversation created",
        data: { conversation },
      });
    } catch (error) {
      next(error);
    }
  },

  async getConversationById(req, res, next) {
    try {
      const conversation = await conversationService.getConversationById(
        req.params.id,
        req.user.userId
      );
      return res.status(200).json({
        success: true,
        data: { conversation },
      });
    } catch (error) {
      next(error);
    }
  },

  async getMessages(req, res, next) {
    try {
      const result = await conversationService.getMessages({
        conversationId: req.params.id,
        userId: req.user.userId,
        page: req.query.page,
        limit: req.query.limit,
      });
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async sendMessage(req, res, next) {
    try {
      const { content, messageType = "text", imageUrl, imagePublicId } = req.body;
      const message = await conversationService.sendMessage({
        conversationId: req.params.id,
        senderId: req.user.userId,
        content,
        messageType,
        imageUrl,
        imagePublicId,
      });
      return res.status(201).json({
        success: true,
        message: "Message sent",
        data: { message },
      });
    } catch (error) {
      next(error);
    }
  },

  async markAsRead(req, res, next) {
    try {
      await conversationService.markMessagesAsRead({
        conversationId: req.params.id,
        userId: req.user.userId,
      });
      return res.status(200).json({
        success: true,
        message: "Messages marked as read",
      });
    } catch (error) {
      next(error);
    }
  },
};
