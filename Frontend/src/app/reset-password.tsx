import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { authService } from "@/services/authService";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams();
  const initialEmail = (params.email as string) || "";
  const initialOtp = (params.otp as string) || "";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState(initialOtp);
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
      await authService.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      setSuccess(true);
      setTimeout(() => {
        (router as any).replace("/login");
      }, 2000);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to reset password. Please check your OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
      <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Image
            source={require("../../assets/images/averra-mascot.png")}
            style={styles.mascotLogo}
            resizeMode="contain"
            accessibilityLabel="AVERRA mascot"
          />
          <Text style={styles.brandTitle}>AVERRA</Text>
          <Text style={styles.brandTagline}>Set New Password</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Reset Password</Text>
          <Text style={styles.sectionSubtitle}>
            Enter your OTP code and choose a new secure password
          </Text>

          <Input
            label="Email address"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Input
            label="6-Digit OTP Code"
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
            maxLength={6}
          />

          <Input
            label="New password (min 6 characters)"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />

          <Input
            label="Confirm new password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {success ? (
            <View style={styles.successContainer}>
              <Text style={styles.successText}>
                Password reset successfully! Redirecting to sign in...
              </Text>
            </View>
          ) : null}

          <Button
            title="Reset Password"
            onPress={handleReset}
            loading={loading}
            disabled={success}
          />

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => (router as any).replace("/login")}
          >
            <Text style={styles.backButtonText}>← Back to Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
    alignItems: "center",
    justifyContent: "center",
    maxWidth: 440,
    width: "100%",
    alignSelf: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.four,
  },
  mascotLogo: {
    width: 80,
    height: 85,
    marginBottom: Spacing.one,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: 3,
    color: Colors.textPrimary,
  },
  brandTagline: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: Spacing.half,
  },
  formContainer: {
    width: "100%",
    backgroundColor: Colors.surface,
    padding: Spacing.five,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Spacing.half,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: Spacing.four,
    lineHeight: 18,
  },
  errorContainer: {
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.small,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  errorText: {
    fontSize: 13,
    color: Colors.error,
    textAlign: "center",
  },
  successContainer: {
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.small,
    padding: Spacing.three,
    marginBottom: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.success,
  },
  successText: {
    fontSize: 13,
    color: Colors.success,
    textAlign: "center",
    fontWeight: "600",
  },
  backButton: {
    marginTop: Spacing.four,
    alignItems: "center",
  },
  backButtonText: {
    fontSize: 14,
    color: Colors.forestGreen,
    fontWeight: "600",
  },
});

