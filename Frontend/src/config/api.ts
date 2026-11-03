export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1";

export const API_CONFIG = {
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
};

export const DEMO_CREDENTIALS = {
  admin: { email: "admin@locallens.demo", password: "Admin123!" },
  host: { email: "maria@locallens.demo", password: "Host123!" },
  tourist: { email: "alex@locallens.demo", password: "Tourist123!" },
};
