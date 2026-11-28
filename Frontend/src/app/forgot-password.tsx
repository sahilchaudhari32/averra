import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { AuthBrandHeader } from "@/components/auth/AuthBrandHeader";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { authService } from "@/services/authService";
import { authStyles as styles } from "@/styles/auth.styles";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [otpPreview, setOtpPreview] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleRequestOtp = async () => {
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setError("");
    setMessage("");
    setOtpPreview("");
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      setMessage(res.message || "OTP generated successfully.");
      if (res.otpDemoPreview) setOtpPreview(res.otpDemoPreview);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to request OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoToReset = () => {
    (router as any).push({ pathname: "/reset-password", params: { email: email.trim(), otp: otpPreview || "" } });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scrollCentered} showsVerticalScrollIndicator={false}>
          <AuthBrandHeader tagline="Password Recovery" compact />
          <View style={styles.card}>
            <Text style={styles.headingSm}>Forgot Password?</Text>
            <Text style={styles.subheading}>
              Enter your registered email address and we will provide an OTP code to reset your password.
            </Text>

            <Input
              label="Email address"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {message ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>{message}</Text>
                {otpPreview ? (
                  <View style={styles.otpBox}>
                    <Text style={styles.otpLabel}>Verification OTP Code:</Text>
                    <Text style={styles.otpValue}>{otpPreview}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            {!otpPreview ? (
              <Button title="Send Reset OTP" onPress={handleRequestOtp} loading={loading} />
            ) : (
              <Button title="Continue to Reset Password" onPress={handleGoToReset} />
            )}

            <TouchableOpacity style={styles.backButton} onPress={() => (router as any).replace("/login")}>
              <Text style={styles.backButtonText}>← Back to Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
