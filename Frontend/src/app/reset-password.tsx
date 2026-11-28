import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { AuthBrandHeader } from "@/components/auth/AuthBrandHeader";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { authService } from "@/services/authService";
import { authStyles as styles } from "@/styles/auth.styles";

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams();
  const [email, setEmail] = useState((params.email as string) || "");
  const [otp, setOtp] = useState((params.otp as string) || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleReset = async () => {
    if (!email.trim() || !otp.trim() || !newPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await authService.resetPassword({ email: email.trim(), otp: otp.trim(), newPassword });
      setSuccess(true);
      setTimeout(() => (router as any).replace("/login"), 2000);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to reset password. Please check your OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scrollCentered} showsVerticalScrollIndicator={false}>
          <AuthBrandHeader tagline="Set New Password" compact />
          <View style={styles.card}>
            <Text style={styles.headingSm}>Reset Password</Text>
            <Text style={styles.subheading}>Enter your OTP code and choose a new secure password</Text>

            <Input label="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            <Input label="6-Digit OTP Code" value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={6} />
            <Input label="New password (min 6 characters)" value={newPassword} onChangeText={setNewPassword} secureTextEntry />
            <Input label="Confirm new password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {success ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>Password reset successfully! Redirecting to sign in...</Text>
              </View>
            ) : null}

            <Button title="Reset Password" onPress={handleReset} loading={loading} disabled={success} />

            <TouchableOpacity style={styles.backButton} onPress={() => (router as any).replace("/login")}>
              <Text style={styles.backButtonText}>← Back to Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
