import api from "@/services/api";
import { tokenStorage } from "@/utils/tokenStorage";

export type UserRole = "tourist" | "insider" | "admin";

export interface User {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  bio?: string;
  avatarUrl?: string;
  interests?: string[];
  homeCity?: string;
  phone?: string;
  languages?: string[];
  providerType?: string;
  phonePublic?: string;
  whatsappPublic?: string;
  emailPublic?: string;
  consentToPublishContact?: boolean;
  verificationStatus?: string;
  status?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  bio?: string;
  homeCity?: string;
  languages?: string[];
  providerType?: string;
  phone?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface UpdateProfileData {
  name?: string;
  bio?: string;
  homeCity?: string;
  interests?: string[];
  avatarUrl?: string;
  languages?: string[];
  phone?: string;
  providerType?: string;
  workingHours?: string;
  meetingPoint?: string;
  website?: string;
  consentToPublishContact?: boolean;
  phonePublic?: string;
  whatsappPublic?: string;
  emailPublic?: string;
}

export const authService = {
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post("/auth/register", data);
    const { token } = response.data.data;
    if (token) {
      await tokenStorage.setToken(token);
    }
    return response.data.data;
  },

  async login(data: LoginData): Promise<AuthResponse> {
    const response = await api.post("/auth/login", data);
    const { token } = response.data.data;
    await tokenStorage.setToken(token);
    return response.data.data;
  },

  async forgotPassword(email: string): Promise<{ success: boolean; message: string; otpDemoPreview?: string }> {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  },

  async resetPassword(data: { email: string; otp: string; newPassword: string }): Promise<{ success: boolean; message: string }> {
    const response = await api.post("/auth/reset-password", data);
    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout");
    } catch {
      // ignore errors on logout
    }
    await tokenStorage.removeToken();
  },

  async getMe(): Promise<User> {
    const response = await api.get("/auth/me");
    return response.data.data.user;
  },

  async updateProfile(data: UpdateProfileData): Promise<User> {
    const response = await api.patch("/auth/me", data);
    return response.data.data.user;
  },

  getStoredToken(): Promise<string | null> {
    return tokenStorage.getToken();
  },
};
