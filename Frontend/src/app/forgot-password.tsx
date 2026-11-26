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
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { authService } from "@/services/authService";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";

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
      if (res.otpDemoPreview) {
        setOtpPreview(res.otpDemoPreview);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to request OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoToReset = () => {
    (router as any).push({
      pathname: "/reset-password",
      params: { email: email.trim(), otp: otpPreview || "" },
    });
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
          <Text style={styles.brandTagline}>Password Recovery</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Forgot Password?</Text>
          <Text style={styles.sectionSubtitle}>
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
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {message ? (
            <View style={styles.successContainer}>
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
            <Button
              title="Send Reset OTP"
              onPress={handleRequestOtp}
              loading={loading}
            />
          ) : (
            <Button
              title="Continue to Reset Password"
              onPress={handleGoToReset}
            />
          )}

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
    marginBottom: Spacing.five,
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
  },
  otpBox: {
    marginTop: Spacing.two,
    padding: Spacing.two,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.small,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  otpLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  otpValue: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 6,
    color: Colors.primary,
    marginTop: Spacing.half,
  },
  backButton: {
    marginTop: Spacing.four,
    alignItems: "center",
  },
  backButtonText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
  },
});

