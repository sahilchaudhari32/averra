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

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useAuth } from "@/context/AuthContext";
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

const PROVIDER_TYPES = [
  { id: "individual_guide", label: "Heritage Guide" },
  { id: "artisan_craftsperson", label: "Master Artisan / Craftsperson" },
  { id: "culinary_host", label: "Culinary Host / Food Specialist" },
  { id: "local_historian", label: "Local Historian / Storyteller" },
];

export default function SignupScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RoleValue>("tourist");
  const [phone, setPhone] = useState("");
  const [homeCity, setHomeCity] = useState("Ahmedabad");
  const [providerType, setProviderType] = useState("individual_guide");
  const [languagesStr, setLanguagesStr] = useState("English, Hindi");
  const [bio, setBio] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill in all required fields.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const extra: any = {};
      if (role === "insider") {
        extra.homeCity = homeCity.trim();
        extra.providerType = providerType;
        extra.languages = languagesStr.split(",").map((s) => s.trim()).filter(Boolean);
        if (phone.trim()) extra.phone = phone.trim();
        if (bio.trim()) extra.bio = bio.trim();
      }
      await register(name.trim(), email.trim(), password, role, extra);
      (router as any).replace("/");
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "Signup failed. Please try again."
      );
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

          <Input
            label="Full name *"
            value={name}
            onChangeText={setName}
            autoComplete="name"
          />
          <Input
            label="Email address *"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          <Input
            label="Password (min 6 characters) *"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
          />

          {role === "insider" && (
            <View style={styles.insiderFieldsSection}>
              <Text style={styles.insiderHeader}>Local Insider Information</Text>

              <Input
                label="Base City *"
                value={homeCity}
                onChangeText={setHomeCity}
                placeholder="e.g. Ahmedabad, Jaipur, Udaipur"
              />

              <Input
                label="Phone number (optional)"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />

              <Input
                label="Languages spoken (comma separated)"
                value={languagesStr}
                onChangeText={setLanguagesStr}
                placeholder="e.g. Gujarati, Hindi, English"
              />

              <Text style={styles.fieldLabel}>Specialty / Provider Type</Text>
              <View style={styles.providerTypeGrid}>
                {PROVIDER_TYPES.map((pt) => (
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
                label="Brief Bio / Background"
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={3}
                placeholder="Tell tourists about your local heritage roots and experience..."
              />
            </View>
          )}

          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Button
            title="Create account"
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
    maxWidth: 480,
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
  roleSelector: {
    marginBottom: Spacing.four,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: Spacing.two,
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
    backgroundColor: Colors.successLight,
  },
  roleRadioRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.half,
    gap: Spacing.two,
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: Colors.textSecondary,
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
    fontSize: 15,
    fontWeight: "700",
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
  insiderFieldsSection: {
    marginTop: Spacing.two,
    paddingTop: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    marginBottom: Spacing.three,
  },
  insiderHeader: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: Spacing.three,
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
    paddingVertical: Spacing.one,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  providerChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  providerChipText: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: "500",
  },
  providerChipTextActive: {
    color: Colors.textOnPrimary,
    fontWeight: "600",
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
  footerLinkRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.four,
  },
  footerText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  footerLink: {
    color: Colors.primary,
    fontWeight: "700",
    fontSize: 14,
  },
});
