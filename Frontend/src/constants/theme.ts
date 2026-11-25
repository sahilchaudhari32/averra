import { Platform } from "react-native";

/**
 * AVERRA's single source of visual truth.
 *
 * Screens and components must consume these semantic tokens rather than adding
 * literal colours, ad-hoc spacing, or one-off elevation values.
 */
export const brandTokens = {
  // Brand palette
  deepForest: "#123524",
  forestGreen: "#3E7B27",
  sageGreen: "#85A947",
  warmCream: "#EFE3C2",

  // Semantic surfaces and text
  primary: "#123524",
  secondary: "#3E7B27",
  accent: "#85A947",
  background: "#EFE3C2",
  surface: "#FFFFFF",
  surfaceMuted: "#F6F0E1",
  surfaceElevated: "#FFFFFF",
  border: "#D8D0B9",
  borderLight: "#E8E2D1",
  textPrimary: "#123524",
  textSecondary: "#526454",
  textMuted: "#6B7C6E",
  textOnDark: "#EFE3C2",
  textOnPrimary: "#FFFFFF",
  icon: "#526454",

  // Status
  success: "#3E7B27",
  successLight: "#EBF3E8",
  warning: "#A66A22",
  warningLight: "#FBF3E6",
  error: "#B7473A",
  errorLight: "#FCEEEB",
  info: "#3E7B27",
  infoLight: "#EBF3E8",
  disabled: "#A9AD9E",

  // Supporting/translucent tokens
  primaryDark: "#0B2117",
  primaryLight: "#85A947",
  secondaryLight: "#DDEAC8",
  warmSand: "#85A947",
  text: "#123524",
  backgroundElement: "#F6F0E1",
  backgroundSelected: "#85A94726",
  overlay: "#123524BF",
  backdrop: "#1235248F",
  shimmerBase: "#E8E2D1",
  shimmerHighlight: "#FFFFFF",
} as const;

export const Colors = {
  ...brandTokens,
  light: brandTokens,
  dark: brandTokens,
} as const;

export type ThemeColor = keyof typeof brandTokens;

/**
 * Native system families avoid font flashes while maintaining the intended
 * editorial serif + highly legible sans pairing on every supported platform.
 */
export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "sans-serif",
    serif: "serif",
    rounded: "sans-serif",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    serif: "Iowan Old Style, Palatino Linotype, Georgia, serif",
    rounded: "system-ui, sans-serif",
    mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
  },
})!;

export const Typography = {
  display: { fontFamily: Fonts.serif, fontSize: 32, lineHeight: 40, fontWeight: "700" },
  h1: { fontFamily: Fonts.serif, fontSize: 26, lineHeight: 34, fontWeight: "700" },
  h2: { fontFamily: Fonts.serif, fontSize: 20, lineHeight: 28, fontWeight: "700" },
  h3: { fontFamily: Fonts.sans, fontSize: 17, lineHeight: 24, fontWeight: "700" },
  body: { fontFamily: Fonts.sans, fontSize: 15, lineHeight: 22, fontWeight: "400" },
  bodyStrong: { fontFamily: Fonts.sans, fontSize: 15, lineHeight: 22, fontWeight: "700" },
  caption: { fontFamily: Fonts.sans, fontSize: 12, lineHeight: 16, fontWeight: "500" },
  label: { fontFamily: Fonts.sans, fontSize: 13, lineHeight: 18, fontWeight: "700" },
} as const;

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
  card: 12,
  sheet: 16,
  round: 999,
} as const;

export const Shadow = {
  light: {
    shadowColor: Colors.deepForest,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  medium: {
    shadowColor: Colors.deepForest,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
} as const;

export const Motion = {
  fast: 150,
  standard: 220,
  deliberate: 300,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
