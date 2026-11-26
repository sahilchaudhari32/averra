import Constants from "expo-constants";
import { Platform } from "react-native";

// In-memory override if customized at runtime
let customApiBaseUrl: string | null = null;

export const setCustomApiBaseUrl = (url: string | null) => {
  if (url && url.trim()) {
    let clean = url.trim();
    if (!clean.endsWith("/api/v1")) {
      clean = clean.replace(/\/+$/, "") + "/api/v1";
    }
    customApiBaseUrl = clean;
  } else {
    customApiBaseUrl = null;
  }
};

export const getCustomApiBaseUrl = (): string | null => {
  return customApiBaseUrl;
};

/**
 * Dynamically resolves the API base URL based on device, platform, and network environment:
 * 1. Runtime override (setCustomApiBaseUrl)
 * 2. Explicit environment variable EXPO_PUBLIC_API_BASE_URL
 * 3. Web browser location hostname (if accessed via local network e.g. http://10.71.37.32:8081)
 * 4. Expo Host URI (dynamically extracts the development laptop IP that loaded the bundle on the phone)
 * 5. Local machine IPv4 fallback (10.71.37.32) for physical phone testing
 */
export const resolveApiBaseUrl = (): string => {
  if (customApiBaseUrl) {
    return customApiBaseUrl;
  }

  // 1. Explicit environment variable (supports both EXPO_PUBLIC_API_BASE_URL and EXPO_PUBLIC_API_URL)
  if (process.env.EXPO_PUBLIC_API_BASE_URL) {
    return process.env.EXPO_PUBLIC_API_BASE_URL;
  }
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // 2. Web browser: if accessed over local network, point to that host:5000
  if (Platform.OS === "web") {
    if (typeof window !== "undefined" && window.location?.hostname) {
      const hostname = window.location.hostname;
      if (hostname !== "localhost" && hostname !== "127.0.0.1") {
        return `http://${hostname}:5000/api/v1`;
      }
    }
    return "http://localhost:5000/api/v1";
  }

  // 3. React Native Mobile (Physical phone or Emulator via Expo Metro):
  // Constants.expoConfig?.hostUri or debuggerHost has "<metro-ip>:<port>"
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any)?.manifest2?.extra?.expoClient?.hostUri ||
    (Constants as any)?.manifest?.debuggerHost;

  if (hostUri) {
    const host = hostUri.split(":")[0];
    if (host && host !== "localhost" && host !== "127.0.0.1") {
      return `http://${host}:5000/api/v1`;
    }
  }

  // 4. Default fallback to current development machine IPv4 address
  // (Reachable by physical mobile devices on the same Wi-Fi / Hotspot network)
  return "http://10.71.37.32:5000/api/v1";
};

// Export dynamic accessor
export const getApiBaseUrl = resolveApiBaseUrl;

// Export static fallback for any direct imports
export const API_BASE_URL = resolveApiBaseUrl();

export const API_CONFIG = {
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
};

export const DEMO_CREDENTIALS = {
  admin: { email: "admin@averra.com", password: "Admin123!" },
  host: { email: "aarav@averra.com", password: "Host123!" },
  tourist: { email: "tourist@averra.com", password: "Tourist123!" },
};
