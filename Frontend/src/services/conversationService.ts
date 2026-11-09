import api from "@/services/api";

export interface Conversation {
  _id: string;
  participants: Array<{
    _id: string;
    name: string;
    username: string;
    avatarUrl: string;
    verificationStatus: string;
  }>;
  type: string;
  name: string;
  avatar: string;
  lastMessage: string;
  lastMessageAt: string;
  lastMessageBy: string;
  unreadCount: Record<string, number>;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  _id: string;
  conversationId: string;
  senderId: string;
  recipientId: string | null;
  content: string;
  messageType: string;
  imageUrl: string;
  imagePublicId: string;
  readBy: string[];
  readAt: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  sender?: {
    _id: string;
    name: string;
    username: string;
    avatarUrl: string;
  };
}

export interface ConversationResponse {
  conversations: Conversation[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface MessageResponse {
  messages: Message[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export const conversationService = {
  async getConversations(params?: { page?: number; limit?: number }): Promise<ConversationResponse> {
    const response = await api.get("/conversations", { params });
    return response.data.data;
  },

  async createConversation(participantIds: string[]): Promise<{ conversation: Conversation }> {
    const response = await api.post("/conversations", { participantIds });
    return response.data.data;
  },

  async getConversationById(id: string): Promise<{ conversation: Conversation }> {
    const response = await api.get(`/conversations/${id}`);
    return response.data.data;
  },

  async getMessages(conversationId: string, params?: { page?: number; limit?: number }): Promise<MessageResponse> {
    const response = await api.get(`/conversations/${conversationId}/messages`, { params });
    return response.data.data;
  },

  async sendMessage(data: {
    conversationId: string;
    content: string;
    messageType?: string;
    imageUrl?: string;
    imagePublicId?: string;
  }): Promise<{ message: Message }> {
    const response = await api.post(`/conversations/${data.conversationId}/messages`, data);
    return response.data.data;
  },

  async markAsRead(conversationId: string): Promise<{ success: boolean; message: string }> {
    const response = await api.post(`/conversations/${conversationId}/read`);
    return response.data;
  },
};
