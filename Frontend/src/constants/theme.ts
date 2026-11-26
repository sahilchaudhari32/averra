/**
 * AVERRA — Global UI Color System Implementation
 *
 * 1. Official Brand Palette:
 * - Primary Deep Forest: #123524
 * - Secondary Forest Green: #3E7B27
 * - Accent Sage Green: #85A947
 * - Warm Cream: #EFE3C2
 *
 * 2. Centralized Semantic Tokens:
 * - primary: #123524
 * - secondary: #3E7B27
 * - accent: #85A947
 * - background: #EFE3C2
 * - surface: #FFFFFF
 * - surfaceMuted: #F6F0E1
 * - textPrimary: #123524
 * - textSecondary: #526454
 * - textOnPrimary: #FFFFFF
 * - border: #D8D0B9
 * - success: #3E7B27
 * - warning: #A66A22
 * - error: #B7473A
 * - disabled: #A9AD9E
 */

import { Platform } from "react-native";

export const brandTokens = {
  // Official brand palette
  primary: "#123524",   // alias → deepForest (keeps legacy references working)
  secondary: "#3E7B27", // alias → forestGreen
  accent: "#85A947",    // Accent Sage Green
  background: "#EFE3C2", // Warm Cream

  // Reusable semantic tokens
  surface: "#FFFFFF",
  surfaceMuted: "#F6F0E1",
  textPrimary: "#123524",
  textSecondary: "#526454",
  textOnPrimary: "#FFFFFF",
  textOnDark: "#FFFFFF",
  icon: "#123524",
  border: "#D8D0B9",
  success: "#3E7B27",
  warning: "#A66A22",
  error: "#B7473A",
  disabled: "#A9AD9E",

  // Direct brand accessors
  deepForest: "#123524",
  forestGreen: "#3E7B27",
  sageGreen: "#85A947",
  warmCream: "#EFE3C2",

  // Backward compatibility & semantic helper aliases
  primaryDark: "#0B2117",
  primaryLight: "#85A947",
  secondaryLight: "#DDEAC8",
  warmSand: "#85A947", // Sage Green mapped
  surfaceElevated: "#F6F0E1",
  text: "#123524",
  textMuted: "#6B7C6E",
  borderLight: "#E8E2D1",
  backgroundElement: "#F6F0E1",
  backgroundSelected: "#85A94726",

  // Soft status indicators
  successLight: "#EBF3E8",
  warningLight: "#FBF3E6",
  errorLight: "#FCEEEB",
  info: "#3E7B27",
  infoLight: "#EBF3E8",

  // Hero / Modal Overlay
  overlay: "rgba(18, 53, 36, 0.75)",
} as const;

export const Colors = {
  ...brandTokens,
  light: brandTokens,
  dark: brandTokens,
} as const;

export type ThemeColor = keyof typeof brandTokens;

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
  card: 16,
  round: 999,
} as const;

export const Typography = {
  display: {
    fontSize: 32,
    fontWeight: "800" as const,
    lineHeight: 38,
    letterSpacing: -0.5,
  },
  h1: {
    fontSize: 26,
    fontWeight: "800" as const,
    lineHeight: 32,
    letterSpacing: -0.4,
  },
  h2: {
    fontSize: 20,
    fontWeight: "700" as const,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  h3: {
    fontSize: 17,
    fontWeight: "700" as const,
    lineHeight: 22,
  },
  body: {
    fontSize: 15,
    fontWeight: "400" as const,
    lineHeight: 22,
  },
  bodyStrong: {
    fontSize: 15,
    fontWeight: "700" as const,
    lineHeight: 22,
  },
  label: {
    fontSize: 13,
    fontWeight: "600" as const,
    lineHeight: 18,
  },
  caption: {
    fontSize: 12,
    fontWeight: "500" as const,
    lineHeight: 16,
  },
} as const;

export const Shadow = {
  light: {
    shadowColor: "#123524",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  medium: {
    shadowColor: "#123524",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
