/**
 * LocalLens design tokens — warm editorial travel aesthetic.
 * Earthy neutrals, deep forest/teal accents, generous whitespace.
 */

import { Platform } from "react-native";

const baseColors = {
  // Brand colors
  primary: "#2D5A3E", // deep forest green
  primaryDark: "#1E402A",
  primaryLight: "#E8F3EC",
  secondary: "#0F7B6C", // teal accent
  secondaryLight: "#E3F4F1",

  // Neutrals
  background: "#FAF7F2", // warm off-white
  surface: "#FFFFFF",
  surfaceElevated: "#F5F1E9",

  text: "#2A2A2A",
  textSecondary: "#6B6B6B",
  textMuted: "#9A9A9A",
  textOnPrimary: "#FFFFFF",

  border: "#E7E2D8",
  borderLight: "#F0EBDF",
  backgroundElement: "#F0EBDF",
  backgroundSelected: "#E8DCC8",

  // Status colors
  success: "#4A7C59",
  successLight: "#E9F2EC",
  warning: "#C88B2E",
  warningLight: "#FBF3E4",
  error: "#B3402E",
  errorLight: "#FBEDEA",
  info: "#0F7B6C",
  infoLight: "#E3F4F1",

  // Overlay
  overlay: "rgba(42, 42, 42, 0.6)",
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
