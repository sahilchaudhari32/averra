import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

import { AppButton } from "@/components/ui/AppButton";
import { AppInput } from "@/components/ui/AppInput";
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/authService";
import { formatApiError } from "@/services/api";
import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";

function validateEmail(email: string) {
  return /^\S+@\S+\.\S+$/.test(email.trim());
}

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const router = useRouter();

  const validate = () => {
    let valid = true;
    setEmailError("");
    setPasswordError("");
    setServerError("");

    if (!email.trim()) {
      setEmailError("Email or username is required.");
      valid = false;
    } else if (email.includes("@") && !validateEmail(email)) {
      setEmailError("Please enter a valid email address.");
      valid = false;
    }

    if (!password) {
      setPasswordError("Password is required.");
      valid = false;
    }

    return valid;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
      const me = await authService.getMe();
      if (me?.role === "admin") {
        (router as any).replace("/admin/dashboard");
      } else if (me?.role === "insider") {
        (router as any).replace("/host/dashboard");
      } else {
        (router as any).replace("/discover");
      }
    } catch (err: any) {
      setServerError(formatApiError(err, "Incorrect email or password. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <Animated.View entering={FadeInDown.delay(0).duration(500)} style={styles.logoWrap}>
            <Image
              source={require("../../assets/images/averra-mascot.png")}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="AVERRA logo"
            />
            <Text style={styles.wordmark}>AVERRA</Text>
          </Animated.View>

          {/* Form card */}
          <Animated.View entering={FadeInUp.delay(200).duration(400)} style={styles.card}>
            <Text style={styles.heading}>Welcome back</Text>
            <Text style={styles.subheading}>Sign in to discover authentic local experiences</Text>

            <View style={styles.fields}>
              <AppInput
                label="Email or Username"
                value={email}
                onChangeText={(v) => { setEmail(v); setEmailError(""); setServerError(""); }}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                returnKeyType="next"
                error={emailError}
                required
              />

              <AppInput
                label="Password"
                value={password}
                onChangeText={(v) => { setPassword(v); setPasswordError(""); setServerError(""); }}
                placeholder="••••••••"
                secure
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                error={passwordError}
                required
              />

              {serverError ? (
                <View style={styles.serverErrorWrap}>
                  <Text accessibilityRole="alert" style={styles.serverError}>{serverError}</Text>
                </View>
              ) : null}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Forgot password"
                onPress={() => (router as any).push("/forgot-password")}
                style={({ pressed }) => [styles.forgotWrap, pressed && styles.pressed]}
              >
                <Text style={styles.forgot}>Forgot password?</Text>
              </Pressable>
            </View>

            <AppButton
              label="Log In"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              variant="primary"
            />
          </Animated.View>

          {/* Sign up link */}
          <Animated.View entering={FadeInUp.delay(350).duration(400)} style={styles.footer}>
            <Text style={styles.footerText}>{"Don't have an account? "}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create an account"
              onPress={() => (router as any).push("/signup")}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <Text style={styles.signUpLink}>Sign Up</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
    paddingTop: Spacing.five,
  },
  logoWrap: {
    alignItems: "center",
    marginBottom: Spacing.five,
  },
  logo: { width: 100, height: 104 },
  wordmark: {
    ...Typography.h1,
    color: Colors.deepForest,
    letterSpacing: 4,
    marginTop: Spacing.one,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.five,
    width: "100%",
    maxWidth: 480,
    gap: Spacing.three,
    shadowColor: Colors.deepForest,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  heading: {
    ...Typography.h1,
    color: Colors.deepForest,
  },
  subheading: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: -Spacing.one,
  },
  fields: { gap: Spacing.three },
  serverErrorWrap: {
    backgroundColor: Colors.errorLight,
    borderColor: Colors.error,
    borderWidth: 1,
    borderRadius: BorderRadius.small,
    padding: Spacing.two,
  },
  serverError: {
    ...Typography.caption,
    color: Colors.error,
  },
  forgotWrap: {
    alignSelf: "flex-end",
    paddingVertical: Spacing.half,
  },
  forgot: {
    ...Typography.caption,
    color: Colors.forestGreen,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.four,
    justifyContent: "center",
  },
  footerText: { ...Typography.body, color: Colors.textSecondary },
  signUpLink: { ...Typography.bodyStrong, color: Colors.forestGreen },
  pressed: { opacity: 0.75 },
});
