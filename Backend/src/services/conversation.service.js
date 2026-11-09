import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";

export const conversationService = {
  async getConversations({ userId, page = 1, limit = 20 }) {
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [conversations, total] = await Promise.all([
      Conversation.find({ participants: userId, isArchived: false })
        .populate("participants", "name username avatarUrl verificationStatus")
        .populate("lastMessageBy", "name username")
        .sort({ lastMessageAt: -1, updatedAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Conversation.countDocuments({ participants: userId, isArchived: false }),
    ]);

    return {
      conversations,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      page: Number(page),
      limit: Number(limit),
    };
  },

  async createConversation({ participantIds, currentUserId }) {
    // Add current user to participants
    const allParticipants = [...new Set([...participantIds, currentUserId])];

    if (allParticipants.length < 2) {
      const error = new Error("A conversation requires at least 2 participants");
      error.statusCode = 400;
      throw error;
    }

    // For direct conversations, check if one already exists
    if (allParticipants.length === 2) {
      const existing = await Conversation.findOne({
        type: "direct",
        participants: { $all: allParticipants, $size: 2 },
      });
      if (existing) {
        return existing;
      }
    }

    const conversation = await Conversation.create({
      participants: allParticipants,
      type: participantIds.length === 2 ? "direct" : "group",
    });

    return conversation;
  },

  async getConversationById(conversationId, userId) {
    const conversation = await Conversation.findById(conversationId)
      .populate("participants", "name username avatarUrl verificationStatus")
      .populate("lastMessageBy", "name username");

    if (!conversation) {
      const error = new Error("Conversation not found");
      error.statusCode = 404;
      throw error;
    }

    if (!conversation.participants.some((p) => p._id.toString() === userId)) {
      const error = new Error("Not authorized to access this conversation");
      error.statusCode = 403;
      throw error;
    }

    return conversation;
  },

  async getMessages({ conversationId, userId, page = 1, limit = 50 }) {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      const error = new Error("Conversation not found");
      error.statusCode = 404;
      throw error;
    }

    if (!conversation.participants.some((p) => p.toString() === userId)) {
      const error = new Error("Not authorized to access this conversation");
      error.statusCode = 403;
      throw error;
    }

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [messages, total] = await Promise.all([
      Message.find({ conversationId })
        .populate("senderId", "name username avatarUrl")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Message.countDocuments({ conversationId }),
    ]);

    return {
      messages: messages.reverse(),
      total,
      totalPages: Math.ceil(total / Number(limit)),
      page: Number(page),
      limit: Number(limit),
    };
  },

  async sendMessage({ conversationId, senderId, content, messageType = "text", imageUrl = "", imagePublicId = "" }) {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      const error = new Error("Conversation not found");
      error.statusCode = 404;
      throw error;
    }

    if (!conversation.participants.some((p) => p.toString() === senderId)) {
      const error = new Error("Not authorized to send messages in this conversation");
      error.statusCode = 403;
      throw error;
    }

    const message = await Message.create({
      conversationId,
      senderId,
      content,
      messageType,
      imageUrl,
      imagePublicId,
    });

    // Update conversation
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: content,
      lastMessageAt: new Date(),
      lastMessageBy: senderId,
    });

    return message;
  },

  async markMessagesAsRead({ conversationId, userId }) {
    await Message.updateMany(
      { conversationId, senderId: { $ne: userId }, readBy: { $ne: userId } },
      { $addToSet: { readBy: userId }, readAt: new Date() }
    );
    return { success: true };
  },
};
