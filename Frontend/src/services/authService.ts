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
}

export const authService = {
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post("/auth/register", data);
    return response.data.data;
  },

  async login(data: LoginData): Promise<AuthResponse> {
    const response = await api.post("/auth/login", data);
    const { token } = response.data.data;
    await tokenStorage.setToken(token);
    return response.data.data;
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
    const response = await api.patch("/users/me", data);
    return response.data.data.user;
  },

  getStoredToken(): Promise<string | null> {
    return tokenStorage.getToken();
  },
};
