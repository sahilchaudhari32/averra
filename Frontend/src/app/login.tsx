import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/authService";
import { formatApiError } from "@/services/api";
import { resolveApiBaseUrl, setCustomApiBaseUrl } from "@/config/api";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [serverUrl, setServerUrl] = useState(resolveApiBaseUrl());
  const [serverSuccessMsg, setServerSuccessMsg] = useState("");

  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError("Please enter both email/username and password.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      const currentUser = await authService.getMe();
      if (currentUser?.role === "admin") {
        (router as any).replace("/admin/dashboard");
      } else if (currentUser?.role === "insider") {
        (router as any).replace("/host/dashboard");
      } else {
        (router as any).replace("/");
      }
    } catch (err: any) {
      setError(formatApiError(err, "Login failed. Please check your credentials."));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveServerUrl = () => {
    setCustomApiBaseUrl(serverUrl.trim());
    setServerSuccessMsg(`Updated API URL to: ${resolveApiBaseUrl()}`);
    setTimeout(() => setServerSuccessMsg(""), 3000);
  };

  const fillDemoAccount = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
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
          <Text style={styles.sectionTitle}>Welcome Back</Text>
          <Text style={styles.sectionSubtitle}>
            Sign in to discover authentic local experiences across India
          </Text>

          <Input
            label="Email or Username"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            placeholder="e.g. tourist@averra.com or username"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="current-password"
            placeholder="••••••••"
          />

          <View style={styles.forgotPasswordRow}>
            <TouchableOpacity onPress={() => (router as any).push("/forgot-password")}>
              <Text style={styles.forgotPasswordText}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          {error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={16} color={Colors.error} style={{ marginRight: 6 }} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Button
            title="Sign in"
            onPress={handleLogin}
            loading={loading}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            title="Create an account"
            variant="outline"
            onPress={() => (router as any).push("/signup")}
          />

          {/* Quick Demo Accounts */}
          <View style={styles.demoSection}>
            <Text style={styles.demoSectionTitle}>Demo Accounts (Tap to test):</Text>
            <View style={styles.demoButtonsRow}>
              <TouchableOpacity
                style={styles.demoChip}
                onPress={() => fillDemoAccount("tourist@averra.com", "Tourist123!")}
              >
                <Text style={styles.demoChipText}>Tourist</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.demoChip}
                onPress={() => fillDemoAccount("aarav@averra.com", "Host123!")}
              >
                <Text style={styles.demoChipText}>Insider (Ahmedabad)</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.demoChip}
                onPress={() => fillDemoAccount("admin@averra.com", "Admin123!")}
              >
                <Text style={styles.demoChipText}>Admin</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Mobile Server Connection Helper */}
          <View style={styles.serverHelperSection}>
            <TouchableOpacity
              style={styles.serverToggleRow}
              onPress={() => setShowServerConfig(!showServerConfig)}
            >
              <Ionicons name="hardware-chip-outline" size={14} color={Colors.textSecondary} />
              <Text style={styles.serverToggleText}>
                Backend: {resolveApiBaseUrl()}
              </Text>
              <Ionicons
                name={showServerConfig ? "chevron-up" : "chevron-down"}
                size={14}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>

            {showServerConfig && (
              <View style={styles.serverConfigBox}>
                <Text style={styles.serverConfigHint}>
                  Physical phone test tip: If your laptop IP changes, update the API address below:
                </Text>
                <TextInput
                  value={serverUrl}
                  onChangeText={setServerUrl}
                  style={styles.serverInput}
                  placeholder="http://10.71.37.32:5000/api/v1"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity style={styles.saveServerBtn} onPress={handleSaveServerUrl}>
                  <Text style={styles.saveServerBtnText}>Apply Server Address</Text>
                </TouchableOpacity>
                {serverSuccessMsg ? (
                  <Text style={styles.serverSuccessText}>{serverSuccessMsg}</Text>
                ) : null}
              </View>
            )}
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By signing in, you agree to AVERRA's terms & privacy policies.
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
    width: 90,
    height: 95,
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
  forgotPasswordRow: {
    alignItems: "flex-end",
    marginBottom: Spacing.three,
  },
  forgotPasswordText: {
    fontSize: 13,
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
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: Spacing.four,
    gap: Spacing.two,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    fontSize: 12,
    color: Colors.textSecondary,
    textTransform: "uppercase",
  },
  demoSection: {
    marginTop: Spacing.four,
    paddingTop: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  demoSectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Spacing.two,
  },
  demoButtonsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  demoChip: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  demoChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  serverHelperSection: {
    marginTop: Spacing.four,
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  serverToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 4,
  },
  serverToggleText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
  serverConfigBox: {
    marginTop: Spacing.two,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: BorderRadius.small,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  serverConfigHint: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: Spacing.two,
    lineHeight: 15,
  },
  serverInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.small,
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    fontSize: 12,
    color: Colors.textPrimary,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    marginBottom: Spacing.two,
  },
  saveServerBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.small,
    paddingVertical: 6,
    alignItems: "center",
  },
  saveServerBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  serverSuccessText: {
    fontSize: 11,
    color: Colors.success,
    marginTop: Spacing.one,
    textAlign: "center",
  },
  footer: {
    marginTop: Spacing.four,
  },
  footerText: {
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});
