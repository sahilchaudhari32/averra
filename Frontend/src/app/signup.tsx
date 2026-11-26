import { useCallback, useState } from "react";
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
import Feather from "@expo/vector-icons/Feather";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

import { AppButton } from "@/components/ui/AppButton";
import { AppInput } from "@/components/ui/AppInput";
import { AppChip } from "@/components/ui/AppChip";
import { useAuth } from "@/context/AuthContext";
import { formatApiError } from "@/services/api";
import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";

type RoleValue = "tourist" | "insider";

const ROLES: { value: RoleValue; label: string; icon: string; desc: string }[] = [
  { value: "tourist", label: "Tourist / Explorer", icon: "compass", desc: "Discover hidden gems worldwide" },
  { value: "insider", label: "Local Insider / Guide", icon: "map", desc: "Host & share authentic local experiences" },
];

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ chars", met: password.length >= 8 },
    { label: "Uppercase", met: /[A-Z]/.test(password) },
    { label: "Lowercase", met: /[a-z]/.test(password) },
    { label: "Number", met: /[0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.met).length;
  const colors = ["#B7473A", "#A66A22", "#A66A22", "#3E7B27", "#3E7B27"];
  const labels = ["Weak", "Fair", "Fair", "Strong", "Strong"];

  if (!password) return null;
  return (
    <View style={pwStyles.row}>
      {[0, 1, 2, 3].map((i) => (
        <View
          key={i}
          style={[pwStyles.bar, { backgroundColor: i < score ? colors[score] : Colors.border }]}
        />
      ))}
      <Text style={[pwStyles.label, { color: colors[score] }]}>{labels[score]}</Text>
    </View>
  );
}

const pwStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  label: { ...Typography.caption, fontWeight: "700", minWidth: 44 },
});

export default function SignupScreen() {
  const router = useRouter();
  const { registerTourist, registerLocalInsider } = useAuth();

  const [role, setRole] = useState<RoleValue>("tourist");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("India");
  const [homeCity, setHomeCity] = useState("");
  const [bio, setBio] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const setError = (field: string, msg: string) =>
    setErrors((prev) => ({ ...prev, [field]: msg }));

  const clearError = (field: string) =>
    setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Full name is required.";
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim()))
      newErrors.email = "Valid email address required.";
    if (username.trim() && !/^[a-zA-Z0-9_]{3,50}$/.test(username.trim()))
      newErrors.username = "3–50 characters: letters, numbers, underscores only.";
    if (!password) newErrors.password = "Password is required.";
    else if (password.length < 8) newErrors.password = "At least 8 characters required.";
    else if (!/[A-Z]/.test(password)) newErrors.password = "Must contain at least one uppercase letter.";
    else if (!/[a-z]/.test(password)) newErrors.password = "Must contain at least one lowercase letter.";
    else if (!/[0-9]/.test(password)) newErrors.password = "Must contain at least one number.";
    if (password !== confirmPassword)
      newErrors.confirmPassword = "Passwords do not match.";
    if (!country.trim()) newErrors.country = "Country is required.";
    if (!termsAccepted) newErrors.terms = "You must accept the terms to continue.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [name, email, username, password, confirmPassword, country, termsAccepted]);

  const handleSignup = async () => {
    if (!validate()) return;
    setServerError("");
    setLoading(true);
    try {
      if (role === "tourist") {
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
      } else {
        await registerLocalInsider({
          name: name.trim(),
          email: email.trim(),
          username: username.trim() || undefined,
          password,
          country: country.trim(),
          city: homeCity.trim(),
          bio: bio.trim(),
          localInsiderType: "guide",
          languages: ["English"],
          areasServed: [homeCity.trim()],
          experienceCategories: ["culture"],
          consentToPublishContact: true,
        });
      }
      (router as any).replace("/discover");
    } catch (err: any) {
      const msg = formatApiError(err, "Sign up failed. Please check your details.");
      setServerError(msg);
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
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
            <Image
              source={require("../../assets/images/averra-mascot.png")}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="AVERRA logo"
            />
            <Text style={styles.wordmark}>AVERRA</Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(150).duration(400)} style={styles.card}>
            <Text style={styles.heading}>Create your account</Text>

            {/* Account type selector */}
            <View style={styles.roleRow}>
              {ROLES.map((r) => (
                <Pressable
                  key={r.value}
                  accessibilityRole="radio"
                  accessibilityLabel={r.label}
                  accessibilityState={{ checked: role === r.value }}
                  onPress={() => setRole(r.value)}
                  style={[styles.roleCard, role === r.value && styles.roleCardActive]}
                >
                  <Feather
                    name={r.icon as any}
                    size={18}
                    color={role === r.value ? Colors.forestGreen : Colors.icon}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.roleLabel, role === r.value && styles.roleLabelActive]}>
                      {r.label}
                    </Text>
                    <Text style={styles.roleDesc} numberOfLines={2}>{r.desc}</Text>
                  </View>
                  {role === r.value && (
                    <Feather name="check-circle" size={16} color={Colors.forestGreen} />
                  )}
                </Pressable>
              ))}
            </View>

            {/* Fields */}
            <View style={styles.fields}>
              <AppInput
                label="Full Name"
                value={name}
                onChangeText={(v) => { setName(v); clearError("name"); }}
                placeholder="Your full name"
                error={errors.name}
                required
              />
              <AppInput
                label="Username (optional)"
                value={username}
                onChangeText={(v) => { setUsername(v); clearError("username"); }}
                placeholder="e.g. travel_sahil"
                autoCapitalize="none"
                error={errors.username}
              />
              <AppInput
                label="Email"
                value={email}
                onChangeText={(v) => { setEmail(v); clearError("email"); }}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
                required
              />
              <View>
                <AppInput
                  label="Password"
                  value={password}
                  onChangeText={(v) => { setPassword(v); clearError("password"); }}
                  placeholder="Min. 8 characters"
                  secure
                  error={errors.password}
                  required
                />
                <PasswordStrength password={password} />
              </View>
              <AppInput
                label="Confirm Password"
                value={confirmPassword}
                onChangeText={(v) => { setConfirmPassword(v); clearError("confirmPassword"); }}
                placeholder="Re-enter password"
                secure
                error={errors.confirmPassword}
                required
              />
              <AppInput
                label="Country"
                value={country}
                onChangeText={(v) => { setCountry(v); clearError("country"); }}
                placeholder="e.g. India"
                error={errors.country}
                required
              />
              <AppInput
                label="City (optional)"
                value={homeCity}
                onChangeText={setHomeCity}
                placeholder="e.g. Mumbai"
              />
              {role === "insider" && (
                <AppInput
                  label="Bio"
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Tell travellers about yourself…"
                  multiline
                  numberOfLines={3}
                />
              )}
            </View>

            {/* Terms */}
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
                I accept the{" "}
                <Text style={styles.termsLink}>Terms of Service</Text>
                {" & "}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </Pressable>
            {errors.terms ? (
              <Text accessibilityRole="alert" style={styles.fieldError}>{errors.terms}</Text>
            ) : null}

            {serverError ? (
              <View style={styles.serverErrorWrap}>
                <Text accessibilityRole="alert" style={styles.serverError}>{serverError}</Text>
              </View>
            ) : null}

            <AppButton
              label="Create Account"
              onPress={handleSignup}
              loading={loading}
              disabled={!isFormValid || loading}
              variant="primary"
            />
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300).duration(400)} style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Log in"
              onPress={() => (router as any).push("/login")}
            >
              <Text style={styles.loginLink}>Log In</Text>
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
    paddingTop: Spacing.four,
  },
  header: { alignItems: "center", marginBottom: Spacing.four },
  logo: { width: 80, height: 83 },
  wordmark: { ...Typography.h2, color: Colors.deepForest, letterSpacing: 4, marginTop: Spacing.one },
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
  heading: { ...Typography.h2, color: Colors.deepForest },
  roleRow: { gap: Spacing.two },
  roleCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.three,
    minHeight: 60,
  },
  roleCardActive: { borderColor: Colors.forestGreen, backgroundColor: Colors.secondaryLight },
  roleLabel: { ...Typography.label, color: Colors.textSecondary },
  roleLabelActive: { color: Colors.forestGreen },
  roleDesc: { ...Typography.caption, color: Colors.textSecondary, marginTop: 1 },
  fields: { gap: Spacing.three },
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkboxChecked: { backgroundColor: Colors.forestGreen, borderColor: Colors.forestGreen },
  termsText: { ...Typography.caption, color: Colors.textSecondary, flex: 1 },
  termsLink: { color: Colors.forestGreen, fontWeight: "700" },
  fieldError: { ...Typography.caption, color: Colors.error, marginTop: -Spacing.two },
  serverErrorWrap: {
    backgroundColor: Colors.errorLight,
    borderColor: Colors.error,
    borderWidth: 1,
    borderRadius: BorderRadius.small,
    padding: Spacing.two,
  },
  serverError: { ...Typography.caption, color: Colors.error },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.four,
    justifyContent: "center",
  },
  footerText: { ...Typography.body, color: Colors.textSecondary },
  loginLink: { ...Typography.bodyStrong, color: Colors.forestGreen },
});
