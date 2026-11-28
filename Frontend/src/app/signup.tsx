import { useCallback, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import Animated, { FadeInUp } from "react-native-reanimated";

import { AuthBrandHeader } from "@/components/auth/AuthBrandHeader";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { AppButton } from "@/components/ui/AppButton";
import { AppInput } from "@/components/ui/AppInput";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { formatApiError } from "@/services/api";
import { authStyles as styles } from "@/styles/auth.styles";

export default function SignupScreen() {
  const router = useRouter();
  const { registerTourist } = useAuth();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("India");
  const [homeCity, setHomeCity] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const clearError = (field: string) =>
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });

  const validate = useCallback((): boolean => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Full name is required.";
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Valid email address required.";
    if (username.trim() && !/^[a-zA-Z0-9_]{3,50}$/.test(username.trim())) {
      next.username = "3–50 characters: letters, numbers, underscores only.";
    }
    if (!password) next.password = "Password is required.";
    else if (password.length < 8) next.password = "At least 8 characters required.";
    else if (!/[A-Z]/.test(password)) next.password = "Must contain at least one uppercase letter.";
    else if (!/[a-z]/.test(password)) next.password = "Must contain at least one lowercase letter.";
    else if (!/[0-9]/.test(password)) next.password = "Must contain at least one number.";
    if (password !== confirmPassword) next.confirmPassword = "Passwords do not match.";
    if (!country.trim()) next.country = "Country is required.";
    if (!termsAccepted) next.terms = "You must accept the terms to continue.";

    setErrors(next);
    return Object.keys(next).length === 0;
  }, [name, email, username, password, confirmPassword, country, termsAccepted]);

  const handleSignup = async () => {
    if (!validate()) return;
    setServerError("");
    setLoading(true);
    try {
      await registerTourist({
        name: name.trim(),
        email: email.trim(),
        username: username.trim() || undefined,
        password,
        country: country.trim(),
        city: homeCity.trim(),
        preferredLanguage: "English",
        termsAndPrivacy: termsAccepted,
      });
      (router as any).replace("/discover");
    } catch (err: any) {
      setServerError(formatApiError(err, "Sign up failed. Please check your details."));
    } finally {
      setLoading(false);
    }
  };

  const isFormValid =
    name.trim().length > 0 &&
    /^\S+@\S+\.\S+$/.test(email.trim()) &&
    password.length >= 8 &&
    password === confirmPassword &&
    termsAccepted;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <AuthBrandHeader compact />
          <Animated.View entering={FadeInUp.delay(150).duration(400)} style={styles.card}>
            <Text style={styles.headingSm}>Create your account</Text>

            <View style={styles.fields}>
              <AppInput label="Full Name" value={name} onChangeText={(v) => { setName(v); clearError("name"); }} placeholder="Your full name" error={errors.name} required />
              <AppInput label="Username (optional)" value={username} onChangeText={(v) => { setUsername(v); clearError("username"); }} placeholder="e.g. travel_sahil" autoCapitalize="none" error={errors.username} />
              <AppInput label="Email" value={email} onChangeText={(v) => { setEmail(v); clearError("email"); }} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} required />
              <View>
                <AppInput label="Password" value={password} onChangeText={(v) => { setPassword(v); clearError("password"); }} placeholder="Min. 8 characters" secure error={errors.password} required />
                <PasswordStrength password={password} />
              </View>
              <AppInput label="Confirm Password" value={confirmPassword} onChangeText={(v) => { setConfirmPassword(v); clearError("confirmPassword"); }} placeholder="Re-enter password" secure error={errors.confirmPassword} required />
              <AppInput label="Country" value={country} onChangeText={(v) => { setCountry(v); clearError("country"); }} placeholder="e.g. India" error={errors.country} required />
              <AppInput label="City (optional)" value={homeCity} onChangeText={setHomeCity} placeholder="e.g. Mumbai" />
            </View>

            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: termsAccepted }}
              accessibilityLabel="Accept Terms and Privacy Policy"
              onPress={() => { setTermsAccepted((v) => !v); clearError("terms"); }}
              style={styles.termsRow}
            >
              <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
                {termsAccepted && <Feather name="check" size={12} color={Colors.textOnPrimary} />}
              </View>
              <Text style={styles.termsText}>
                I accept the <Text style={styles.termsLink}>Terms of Service</Text> & <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </Pressable>
            {errors.terms ? <Text accessibilityRole="alert" style={styles.fieldError}>{errors.terms}</Text> : null}

            {serverError ? (
              <View style={styles.errorBox}>
                <Text accessibilityRole="alert" style={styles.errorText}>{serverError}</Text>
              </View>
            ) : null}

            <AppButton label="Create Account" onPress={handleSignup} loading={loading} disabled={!isFormValid || loading} variant="primary" />
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300).duration(400)} style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Log in" onPress={() => (router as any).push("/login")}>
              <Text style={styles.link}>Log In</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
