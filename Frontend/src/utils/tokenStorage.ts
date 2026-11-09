import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "averra_access_token";
const REFRESH_TOKEN_KEY = "averra_refresh_token";

export const tokenStorage = {
  async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    } catch {
      if (Platform.OS === "web") {
        try {
          return localStorage.getItem(ACCESS_TOKEN_KEY);
        } catch {
          return null;
        }
      }
      return null;
    }
  },

  async setToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
    } catch {
      if (Platform.OS === "web") {
        try {
          localStorage.setItem(ACCESS_TOKEN_KEY, token);
        } catch {
          // ignore
        }
      }
    }
  },

  async getRefreshToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    } catch {
      if (Platform.OS === "web") {
        try {
          return localStorage.getItem(REFRESH_TOKEN_KEY);
        } catch {
          return null;
        }
      }
      return null;
    }
  },

  async setRefreshToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
    } catch {
      if (Platform.OS === "web") {
        try {
          localStorage.setItem(REFRESH_TOKEN_KEY, token);
        } catch {
          // ignore
        }
      }
    }
  },

  async removeToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    } catch {
      if (Platform.OS === "web") {
        try {
          localStorage.removeItem(ACCESS_TOKEN_KEY);
          localStorage.removeItem(REFRESH_TOKEN_KEY);
        } catch {
          // ignore
        }
      }
    }
  },

  async clearTokens(): Promise<void> {
    await this.removeToken();
  },
};
