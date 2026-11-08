/**
 * AVERRA design tokens — Discover Beyond the Ordinary.
 * Brand palette: Deep Forest, Sage Green, Warm Sand, Cream, White.
 * Supporting: Secondary text, Border, Success, Warning, Error, Disabled.
 */

import { Platform } from "react-native";

const baseColors = {
  // Brand colors
  primary: "#243B32", // Deep Forest
  primaryDark: "#172720",
  primaryLight: "#456B50", // Sage Green
  sageGreen: "#456B50",
  warmSand: "#D9A66B", // Warm Sand
  secondary: "#D9A66B",
  secondaryLight: "#F0DBC0",

  // Neutrals
  background: "#F3EBDD", // Cream
  surface: "#FFFFFF",
  surfaceElevated: "#FAF6EF",

  text: "#243B32", // Deep Forest for readable high-contrast headings
  textSecondary: "#737B70", // Secondary text
  textMuted: "#9CA39A",
  textOnPrimary: "#FFFFFF",

  border: "#E4DED2", // Border
  borderLight: "#EDE8DF",
  backgroundElement: "#EDE8DF",
  backgroundSelected: "#D9A66B25",

  // Status colors
  success: "#43865B",
  successLight: "#E6F2EB",
  warning: "#D99A37",
  warningLight: "#FBF3E6",
  error: "#C94B4B",
  errorLight: "#FBECEC",
  disabled: "#C8C8C0",
  info: "#456B50",
  infoLight: "#E8F0EA",

  // Overlay
  overlay: "rgba(36, 59, 50, 0.65)",
} as const;

export const Colors = {
  ...baseColors,
  light: baseColors,
  dark: baseColors,
} as const;

export type ThemeColor = keyof typeof baseColors;

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "var(--font-display)",
    serif: "var(--font-serif)",
    rounded: "var(--font-rounded)",
    mono: "var(--font-mono)",
  },
});

export const Spacing = {
  half: 4,
  one: 8,
  two: 12,
  three: 16,
  four: 20,
  five: 24,
  six: 32,
  eight: 40,
} as const;

export const BorderRadius = {
  small: 8,
  medium: 12,
  large: 16,
  round: 999,
} as const;

export const Shadow = {
  light: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  medium: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
