export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1";

export const API_CONFIG = {
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
};

export const DEMO_CREDENTIALS = {
  admin: { email: "admin@averra.com", password: "Admin123!" },
  host: { email: "aarav@averra.com", password: "Host123!" },
  tourist: { email: "tourist@averra.com", password: "Tourist123!" },
};
