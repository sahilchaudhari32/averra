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
import { Ionicons } from "@expo/vector-icons";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useAuth } from "@/context/AuthContext";
import { formatApiError } from "@/services/api";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";

type RoleValue = "tourist" | "insider";

const ROLES = [
  {
    value: "tourist" as RoleValue,
    label: "Tourist / Explorer",
    description: "Discover authentic local heritage, crafts, and food tours",
  },
  {
    value: "insider" as RoleValue,
    label: "Local Insider / Guide",
    description: "Host authentic experiences, share local culture, and welcome guests",
  },
];

const CANONICAL_PROVIDER_TYPES = [
  { id: "guide", label: "Heritage Guide / Storyteller" },
  { id: "seller", label: "Master Artisan / Craftsperson" },
  { id: "experience_provider", label: "Culinary Host / Experience Specialist" },
  { id: "local_explorer", label: "Local Explorer / Scout" },
  { id: "photographer", label: "Photographer / Visual Artist" },
  { id: "host", label: "Community / Cultural Host" },
];

export default function SignupScreen() {
  const [role, setRole] = useState<RoleValue>("tourist");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("India");
  const [homeCity, setHomeCity] = useState("Ahmedabad");
  const [preferredLanguage, setPreferredLanguage] = useState("English");
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Insider-specific state
  const [providerType, setProviderType] = useState("guide");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [languagesStr, setLanguagesStr] = useState("English, Hindi");
  const [bio, setBio] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { registerTourist, registerLocalInsider } = useAuth();
  const router = useRouter();

  const validateInputs = (): string | null => {
    if (!name.trim()) return "Please enter your full name.";
    if (!email.trim()) return "Please enter a valid email address.";

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email.trim())) return "Please enter a valid email address.";

    if (username.trim()) {
      const usernameClean = username.trim();
      if (usernameClean.length < 3 || usernameClean.length > 50) {
        return "Username must be between 3 and 50 characters.";
      }
      if (!/^[a-zA-Z0-9_]+$/.test(usernameClean)) {
        return "Username can only contain letters, numbers, and underscores.";
      }
    }

    if (!password) return "Please enter a password.";
    if (password.length < 8) return "Password must be at least 8 characters long.";
    if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter (A-Z).";
    if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter (a-z).";
    if (!/[0-9]/.test(password)) return "Password must contain at least one number (0-9).";

    if (password !== confirmPassword) {
      return "Passwords do not match. Please re-enter.";
    }

    if (!country.trim()) return "Please specify your country.";
    if (!homeCity.trim()) return "Please specify your base city.";

    if (!termsAccepted) {
      return "Please accept the AVERRA Terms of Service & Privacy Policy to continue.";
    }

    return null;
  };

  const handleSignup = async () => {
    const validationError = validateInputs();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const cleanUsername = username.trim() || undefined;

      if (role === "insider") {
        const languages = languagesStr
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

        await registerLocalInsider({
          name: name.trim(),
          username: cleanUsername,
          email: email.trim().toLowerCase(),
          password,
          country: country.trim(),
          city: homeCity.trim(),
          localInsiderType: providerType,
          businessName: businessName.trim() || undefined,
          languages,
          bio: bio.trim() || undefined,
          publicContactInformation: phone.trim() ? { phone: phone.trim() } : undefined,
          consentToPublishContact: Boolean(phone.trim()),
          termsAndPrivacy: true,
        });

        // Navigate to insider portal
        (router as any).replace("/host/dashboard");
      } else {
        await registerTourist({
          name: name.trim(),
          username: cleanUsername,
          email: email.trim().toLowerCase(),
          password,
          country: country.trim(),
          city: homeCity.trim(),
          preferredLanguage: preferredLanguage.trim() || "English",
          termsAndPrivacy: true,
          travelInterests: [],
        });

        // Navigate to tourist discover feed
        (router as any).replace("/");
      }
    } catch (err: any) {
      setError(formatApiError(err, "Signup failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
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
          <Text style={styles.brandTagline}>Discover Beyond the Ordinary</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Join AVERRA</Text>
          <Text style={styles.sectionSubtitle}>
            Create your account to connect with genuine local journeys
          </Text>

          {/* Account Role Selector */}
          <View style={styles.roleSelector}>
            <Text style={styles.fieldLabel}>I want to join as:</Text>
            {ROLES.map((r) => (
              <TouchableOpacity
                key={r.value}
                style={[
                  styles.roleOption,
                  role === r.value && styles.roleOptionSelected,
                ]}
                onPress={() => setRole(r.value)}
              >
                <View style={styles.roleRadioRow}>
                  <View style={[styles.radioCircle, role === r.value && styles.radioCircleActive]}>
                    {role === r.value ? <View style={styles.radioDot} /> : null}
                  </View>
                  <Text style={[styles.roleText, role === r.value && styles.roleTextSelected]}>
                    {r.label}
                  </Text>
                </View>
                <Text style={styles.roleDesc}>{r.description}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Common Registration Fields */}
          <Input
            label="Full name *"
            value={name}
            onChangeText={setName}
            autoComplete="name"
            placeholder="e.g. Sahil Patel"
          />

          <Input
            label="Username (optional)"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="e.g. sahil_travels"
          />

          <Input
            label="Email address *"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            placeholder="e.g. traveler@example.com"
          />

          <Input
            label="Password (min 8 chars, 1 uppercase, 1 number) *"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
            placeholder="••••••••"
          />

          <Input
            label="Confirm Password *"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoComplete="new-password"
            placeholder="••••••••"
          />

          <View style={styles.rowInputs}>
            <View style={{ flex: 1, marginRight: Spacing.two }}>
              <Input
                label="Country *"
                value={country}
                onChangeText={setCountry}
                placeholder="India"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="Base City *"
                value={homeCity}
                onChangeText={setHomeCity}
                placeholder="Ahmedabad"
              />
            </View>
          </View>

          <Input
            label="Preferred Language"
            value={preferredLanguage}
            onChangeText={setPreferredLanguage}
            placeholder="English"
          />

          {/* Local Insider Specific Fields */}
          {role === "insider" && (
            <View style={styles.insiderFieldsSection}>
              <View style={styles.insiderHeaderRow}>
                <Ionicons name="sparkles" size={16} color={Colors.primary} />
                <Text style={styles.insiderHeader}>Local Insider Information</Text>
              </View>

              <Text style={styles.fieldLabel}>Specialty / Provider Type *</Text>
              <View style={styles.providerTypeGrid}>
                {CANONICAL_PROVIDER_TYPES.map((pt) => (
                  <TouchableOpacity
                    key={pt.id}
                    style={[
                      styles.providerChip,
                      providerType === pt.id && styles.providerChipActive,
                    ]}
                    onPress={() => setProviderType(pt.id)}
                  >
                    <Text
                      style={[
                        styles.providerChipText,
                        providerType === pt.id && styles.providerChipTextActive,
                      ]}
                    >
                      {pt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Input
                label="Business or Studio Name (optional)"
                value={businessName}
                onChangeText={setBusinessName}
                placeholder="e.g. Heritage Walks & Crafts Studio"
              />

              <Input
                label="Phone number (optional)"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="+91 98765 43210"
              />

              <Input
                label="Languages spoken (comma separated)"
                value={languagesStr}
                onChangeText={setLanguagesStr}
                placeholder="e.g. Gujarati, Hindi, English"
              />

              <Input
                label="Brief Bio / Background"
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={3}
                placeholder="Tell travelers about your local roots, traditions, and experience..."
              />
            </View>
          )}

          {/* Terms & Conditions Checkbox */}
          <TouchableOpacity
            style={styles.termsRow}
            onPress={() => setTermsAccepted(!termsAccepted)}
          >
            <View style={[styles.checkbox, termsAccepted && styles.checkboxActive]}>
              {termsAccepted && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
            </View>
            <Text style={styles.termsText}>
              I agree to AVERRA's{" "}
              <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
              <Text style={styles.termsLink}>Privacy Policy</Text> *
            </Text>
          </TouchableOpacity>

          {/* Error Message Container */}
          {error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={16} color={Colors.error} style={{ marginRight: 6 }} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Button
            title={role === "insider" ? "Create Insider Account" : "Create Tourist Account"}
            onPress={handleSignup}
            loading={loading}
          />

          <View style={styles.footerLinkRow}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => (router as any).replace("/login")}>
              <Text style={styles.footerLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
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
    maxWidth: 500,
    width: "100%",
    alignSelf: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.four,
  },
  mascotLogo: {
    width: 85,
    height: 90,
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
    fontStyle: "italic",
    letterSpacing: 0.5,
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
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: Spacing.two,
  },
  roleSelector: {
    marginBottom: Spacing.four,
  },
  roleOption: {
    padding: Spacing.three,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceMuted,
    marginBottom: Spacing.two,
  },
  roleOptionSelected: {
    borderColor: Colors.forestGreen,
    backgroundColor: Colors.surface,
  },
  roleRadioRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginBottom: 4,
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleActive: {
    borderColor: Colors.forestGreen,
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.forestGreen,
  },
  roleText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  roleTextSelected: {
    color: Colors.forestGreen,
  },
  roleDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 26,
    lineHeight: 16,
  },
  rowInputs: {
    flexDirection: "row",
    width: "100%",
  },
  insiderFieldsSection: {
    marginTop: Spacing.two,
    paddingTop: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    marginBottom: Spacing.two,
  },
  insiderHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: Spacing.three,
  },
  insiderHeader: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  providerTypeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  providerChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: BorderRadius.small,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  providerChipActive: {
    backgroundColor: Colors.forestGreen,
    borderColor: Colors.forestGreen,
  },
  providerChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  providerChipTextActive: {
    color: "#FFFFFF",
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.one,
    marginBottom: Spacing.four,
    gap: Spacing.two,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surface,
  },
  checkboxActive: {
    backgroundColor: Colors.forestGreen,
    borderColor: Colors.forestGreen,
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  termsLink: {
    color: Colors.forestGreen,
    fontWeight: "600",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.small,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: Colors.error,
    lineHeight: 18,
  },
  footerLinkRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.four,
  },
  footerText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  footerLink: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.forestGreen,
  },
});
