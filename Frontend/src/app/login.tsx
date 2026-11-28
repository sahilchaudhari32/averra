import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInUp } from "react-native-reanimated";

import { AuthBrandHeader } from "@/components/auth/AuthBrandHeader";
import { AppButton } from "@/components/ui/AppButton";
import { AppInput } from "@/components/ui/AppInput";
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/authService";
import { formatApiError } from "@/services/api";
import { authStyles as styles } from "@/styles/auth.styles";

const validateEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email.trim());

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
      (router as any).replace(me?.role === "admin" ? "/admin/dashboard" : "/discover");
    } catch (err: any) {
      setServerError(formatApiError(err, "Incorrect email or password. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <AuthBrandHeader />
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
                <View style={styles.errorBox}>
                  <Text accessibilityRole="alert" style={styles.errorText}>{serverError}</Text>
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

            <AppButton label="Log In" onPress={handleLogin} loading={loading} disabled={loading} variant="primary" />
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(350).duration(400)} style={styles.footer}>
            <Text style={styles.footerText}>{"Don't have an account? "}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create an account"
              onPress={() => (router as any).push("/signup")}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <Text style={styles.link}>Sign Up</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
