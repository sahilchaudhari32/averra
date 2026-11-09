import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "averra_access_token";
const LEGACY_TOKEN_KEY = "locallens_access_token";

export const tokenStorage = {
  async getToken(): Promise<string | null> {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (token) return token;
      return await SecureStore.getItemAsync(LEGACY_TOKEN_KEY);
    } catch {
      // SecureStore may not be available in all environments (e.g., web without native build)
      if (Platform.OS === "web") {
        try {
          return localStorage.getItem(TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY);
        } catch {
          return null;
        }
      }
      return null;
    }
  },

  async setToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch {
      if (Platform.OS === "web") {
        try {
          localStorage.setItem(TOKEN_KEY, token);
        } catch {
          // ignore
        }
      }
    }
  },

  async removeToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch {
      if (Platform.OS === "web") {
        try {
          localStorage.removeItem(TOKEN_KEY);
        } catch {
          // ignore
        }
      }
    }
  },
};
