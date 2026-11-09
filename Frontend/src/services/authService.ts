import api from "@/services/api";
import { tokenStorage } from "@/utils/tokenStorage";

export type UserRole = "tourist" | "insider" | "admin";

export interface User {
  userId: string;
  username?: string;
  name: string;
  email: string;
  role: UserRole;
  accountStatus?: string;
  bio?: string;
  avatarUrl?: string;
  interests?: string[];
  homeCity?: string;
  homeCountry?: string;
  phone?: string;
  preferredLanguage?: string;
  languages?: string[];
  providerType?: string;
  businessName?: string;
  serviceAreas?: string[];
  meetingPoint?: string;
  workingHours?: string;
  website?: string;
  verificationStatus?: string;
  verifiedAt?: string;
  consentToPublishContact?: boolean;
  phonePublic?: string;
  whatsappPublic?: string;
  emailPublic?: string;
  emailVerified?: boolean;
  status?: string;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  emailVerificationToken?: string;
  message?: string;
}

export interface RegisterTouristData {
  name: string;
  email: string;
  username?: string;
  password: string;
  country: string;
  city?: string;
  preferredLanguage?: string;
  termsAndPrivacy: boolean;
  profileImage?: string;
  bio?: string;
  travelInterests?: string[];
  favouriteTravelCategories?: string[];
}

export interface RegisterLocalInsiderData {
  name: string;
  email: string;
  username?: string;
  password: string;
  country: string;
  city: string;
  localInsiderType: string;
  profileImage?: string;
  bio?: string;
  businessName?: string;
  languages?: string[];
  areasServed?: string[];
  experienceCategories?: string[];
  publicContactInformation?: {
    phone?: string;
    whatsapp?: string;
    email?: string;
  };
  consentToPublishContact?: boolean;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface UpdateProfileData {
  name?: string;
  username?: string;
  bio?: string;
  homeCity?: string;
  homeCountry?: string;
  interests?: string[];
  avatarUrl?: string;
  languages?: string[];
  phone?: string;
  providerType?: string;
  businessName?: string;
  serviceAreas?: string[];
  meetingPoint?: string;
  workingHours?: string;
  website?: string;
  consentToPublishContact?: boolean;
  phonePublic?: string;
  whatsappPublic?: string;
  emailPublic?: string;
  preferredLanguage?: string;
}

export const authService = {
  async registerTourist(data: RegisterTouristData): Promise<AuthResponse> {
    const response = await api.post("/auth/register/tourist", data);
    const { accessToken, refreshToken } = response.data.data;
    if (accessToken) {
      await tokenStorage.setToken(accessToken);
      await tokenStorage.setRefreshToken(refreshToken);
    }
    return response.data.data;
  },

  async registerLocalInsider(data: RegisterLocalInsiderData): Promise<AuthResponse> {
    const response = await api.post("/auth/register/local", data);
    const { accessToken, refreshToken } = response.data.data;
    if (accessToken) {
      await tokenStorage.setToken(accessToken);
      await tokenStorage.setRefreshToken(refreshToken);
    }
    return response.data.data;
  },

  async login(data: LoginData): Promise<AuthResponse> {
    const response = await api.post("/auth/login", data);
    const { accessToken, refreshToken } = response.data.data;
    await tokenStorage.setToken(accessToken);
    await tokenStorage.setRefreshToken(refreshToken);
    return response.data.data;
  },

  async refreshToken(): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshToken = await tokenStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await api.post("/auth/refresh", { refreshToken });
    const { accessToken, refreshToken: newRefreshToken } = response.data.data;
    await tokenStorage.setToken(accessToken);
    await tokenStorage.setRefreshToken(newRefreshToken);
    return { accessToken, refreshToken: newRefreshToken };
  },

  async forgotPassword(email: string): Promise<{ success: boolean; message: string; otpDemoPreview?: string }> {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  },

  async resetPassword(data: { email: string; otp: string; newPassword: string }): Promise<{ success: boolean; message: string }> {
    const response = await api.post("/auth/reset-password", data);
    return response.data;
  },

  async verifyEmail(token: string): Promise<{ success: boolean; message: string }> {
    const response = await api.post("/auth/verify-email", { token });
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

  async logoutAllDevices(): Promise<void> {
    try {
      await api.post("/auth/logout-all");
    } catch {
      // ignore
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

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<{ success: boolean; message: string }> {
    const response = await api.post("/auth/change-password", data);
    return response.data;
  },

  async deactivateAccount(): Promise<{ success: boolean; message: string }> {
    const response = await api.post("/auth/deactivate-account");
    await tokenStorage.removeToken();
    return response.data;
  },

  getStoredToken(): Promise<string | null> {
    return tokenStorage.getToken();
  },

  getStoredRefreshToken(): Promise<string | null> {
    return tokenStorage.getRefreshToken();
  },

  async getActiveSessions(): Promise<any[]> {
    const response = await api.get("/auth/sessions");
    return response.data.data.sessions;
  },

  async revokeSession(sessionId: string): Promise<{ success: boolean; message: string }> {
    const response = await api.delete(`/auth/sessions/${sessionId}`);
    return response.data;
  },
};
