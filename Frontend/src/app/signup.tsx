import { useState } from "react";
import {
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
    label: "Traveler",
    description: "Discover and book local experiences",
  },
  {
    value: "insider" as RoleValue,
    label: "Local Insider",
    description: "Host experiences and manage bookings",
  },
];

export default function SignupScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RoleValue>("tourist");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSignup = async () => {
    setError("");
    setLoading(true);
    try {
      await register(name, email, password, role);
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
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Text style={styles.appName}>LocalLens</Text>
          <Text style={styles.appTagline}>
            Join the community of authentic local explorers
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Create account</Text>
          <Text style={styles.sectionSubtitle}>
            Tell us about yourself to get started
          </Text>

          <Input
            label="Full name"
            value={name}
            onChangeText={setName}
            autoComplete="name"
          />
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
          />

          <View style={styles.roleSelector}>
            <Text style={styles.roleLabel}>Join as</Text>
            {ROLES.map((r) => (
              <TouchableOpacity
                key={r.value}
                style={[
                  styles.roleOption,
                  role === r.value && styles.roleOptionSelected,
                ]}
                onPress={() => setRole(r.value)}
              >
                <Text style={[styles.roleText, role === r.value && styles.roleTextSelected]}>
                  {r.label}
                </Text>
                <Text style={[styles.roleDesc, role === r.value && styles.roleDescSelected]}>
                  {r.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Button
            title="Create account"
            onPress={handleSignup}
            loading={loading}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Already have an account?{" "}
            <TouchableOpacity onPress={() => (router as any).replace("/login")}>
              <Text style={styles.footerLink}>Sign in</Text>
            </TouchableOpacity>
          </Text>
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
    paddingVertical: Spacing.four,
    alignItems: "center",
    justifyContent: "center",
    maxWidth: 420,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.six,
  },
  appName: {
    fontSize: 32,
    fontWeight: 700,
    color: Colors.primary,
  },
  appTagline: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: Spacing.half,
  },
  formContainer: {
    width: "100%",
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 700,
    color: Colors.text,
    marginBottom: Spacing.half,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.five,
  },
  roleSelector: {
    marginBottom: Spacing.four,
  },
  roleLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: Colors.textSecondary,
    marginBottom: Spacing.three,
  },
  roleOption: {
    flexDirection: "column",
    alignItems: "flex-start",
    padding: Spacing.three,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.two,
  },
  roleOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  roleText: {
    fontSize: 16,
    fontWeight: 700,
    color: Colors.text,
    marginBottom: Spacing.half,
  },
  roleTextSelected: {
    color: Colors.primary,
  },
  roleDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  roleDescSelected: {
    color: Colors.textSecondary,
  },
  errorContainer: {
    marginBottom: Spacing.three,
  },
  errorText: {
    fontSize: 13,
    color: Colors.error,
    textAlign: "center",
  },
  footer: {
    marginTop: Spacing.five,
  },
  footerText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  footerLink: {
    color: Colors.primary,
    fontWeight: 600,
  },
});
