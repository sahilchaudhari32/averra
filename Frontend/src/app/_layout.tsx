import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import * as Network from "expo-network";
import { ThemeProvider, DefaultTheme } from "@react-navigation/native";
import { Slot, type ErrorBoundaryProps } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "@/context/AuthContext";
import { Colors, Spacing, Typography } from "@/constants/theme";

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore splash prevent errors
});

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  if (__DEV__) {
    console.error("[AVERRA ErrorBoundary]", error);
  }
  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorTitle}>Something went wrong</Text>
      <Text style={styles.errorMessage}>{error.message}</Text>
      <Pressable onPress={retry} style={styles.retryButton}>
        <Text style={styles.retryText}>Try again</Text>
      </Pressable>
    </View>
  );
}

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
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {
      // Ignore splash hide errors
    });

    let mounted = true;
    Network.getNetworkStateAsync()
      .then((state) => {
        if (mounted) {
          setIsOffline(state.isConnected === false);
        }
      })
      .catch(() => {});

    let subscription: { remove: () => void } | undefined;
    try {
      subscription = Network.addNetworkStateListener((state) => {
        if (mounted) {
          setIsOffline(state.isConnected === false);
        }
      });
    } catch {
      // Ignore network listener errors
    }

    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeProvider value={averraTheme}>
          {isOffline ? (
            <View style={styles.offlineBanner}>
              <Text style={styles.offlineText}>
                You are offline. Some features may be unavailable.
              </Text>
            </View>
          ) : null}
          <Slot />
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  offlineBanner: {
    backgroundColor: Colors.warning,
    paddingVertical: Spacing.half,
    paddingHorizontal: Spacing.three,
    alignItems: "center",
  },
  offlineText: {
    ...Typography.caption,
    color: Colors.surface,
    fontWeight: "600",
  },
  errorContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.five,
  },
  errorTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
    marginBottom: Spacing.one,
  },
  errorMessage: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing.five,
  },
  retryButton: {
    backgroundColor: Colors.forestGreen,
    paddingHorizontal: Spacing.five,
    paddingVertical: Spacing.one,
    borderRadius: 8,
  },
  retryText: {
    ...Typography.body,
    fontWeight: "600",
    color: Colors.surface,
  },
});
