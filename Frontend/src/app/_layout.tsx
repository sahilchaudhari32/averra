import { useEffect } from "react";
import { useColorScheme } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { ThemeProvider, DefaultTheme } from "@react-navigation/native";
import { Slot } from "expo-router";

import { AuthProvider } from "@/context/AuthContext";
import { Colors } from "@/constants/theme";

SplashScreen.preventAutoHideAsync();

const averraTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.secondary,
    background: Colors.background,
    card: Colors.surface,
    text: Colors.textPrimary,
    border: Colors.border,
    notification: Colors.error,
  },
};

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {
      // Ignore splash hide errors
    });
  }, []);

  return (
    <AuthProvider>
      <ThemeProvider value={averraTheme}>
        <Slot />
      </ThemeProvider>
    </AuthProvider>
  );
}
