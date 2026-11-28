import Feather from "@expo/vector-icons/Feather";
import * as LocalAuthentication from "expo-local-authentication";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  AppButton,
  AppInput,
  BottomSheet,
  HeaderBar,
  Toast,
} from "@/components/ui";
import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";

export default function SettingsScreen() {
  const { logout } = useAuth();
  const router = useRouter();

  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>([]);
  const [policies, setPolicies] = useState<Array<{ title: string; content: string }>>([]);
  const [showFaqs, setShowFaqs] = useState(false);
  const [showPolicies, setShowPolicies] = useState(false);

  const [pushNotifications, setPushNotifications] = useState(true);
  const [privateAccount, setPrivateAccount] = useState(false);

  const [passwordSheetVisible, setPasswordSheetVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);
  const [pwError, setPwError] = useState("");

  const [toast, setToast] = useState<{ visible: boolean; message: string; type: "success" | "error" | "info" }>({
    visible: false,
    message: "",
    type: "info",
  });

  useEffect(() => {
    Promise.all([
      api.get("/faqs").catch(() => ({ data: { data: [] } })),
      api.get("/policies").catch(() => ({ data: { data: [] } })),
    ]).then(([fRes, pRes]) => {
      setFaqs(Array.isArray(fRes.data?.data) ? fRes.data.data : []);
      setPolicies(Array.isArray(pRes.data?.data) ? pRes.data.data : []);
    });
  }, []);

  const handleChangePassword = async () => {
    setPwError("");
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPwError("All password fields are required.");
      return;
    }
    if (newPassword.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }

    setChangingPw(true);
    try {
      await api.post("/auth/change-password", { currentPassword, newPassword });
      setPasswordSheetVisible(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setToast({ visible: true, message: "Password updated successfully", type: "success" });
    } catch (err: any) {
      setPwError(err?.response?.data?.message || "Could not change password.");
    } finally {
      setChangingPw(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Deactivate Account",
      "Are you sure you want to deactivate your AVERRA account? You can contact support to restore it.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue",
          style: "destructive",
          onPress: () => {
            Alert.alert("Final Confirmation", "Confirm account deactivation now?", [
              { text: "Cancel", style: "cancel" },
              {
                text: "Deactivate",
                style: "destructive",
                onPress: async () => {
                  try {
                    await api.post("/auth/deactivate-account");
                    await logout();
                    (router as any).replace("/login");
                  } catch {
                    setToast({ visible: true, message: "Failed to deactivate account.", type: "error" });
                  }
                },
              },
            ]);
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert("Log out", "Log out of AVERRA on this device?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          await logout();
          (router as any).replace("/login");
        },
      },
    ]);
  };

  const handleBiometricVerify = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !isEnrolled) {
        setToast({
          visible: true,
          message: "Biometric or device lock is not configured on this device.",
          type: "info",
        });
        return;
      }
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: "Verify your identity for AVERRA",
        fallbackLabel: "Use passcode",
      });
      setToast({
        visible: true,
        message: res.success ? "Identity verified successfully" : "Verification cancelled",
        type: res.success ? "success" : "info",
      });
    } catch {
      setToast({ visible: true, message: "Biometric verification unavailable.", type: "error" });
    }
  };

  const handleToggleNotifications = async (enabled: boolean) => {
    setPushNotifications(enabled);
    if (!enabled) return;
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== "granted") {
        setPushNotifications(false);
        setToast({ visible: true, message: "Notification permission denied.", type: "info" });
        return;
      }
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "AVERRA Travel Alerts Enabled",
          body: "You'll receive notifications for messages, journeys, and nearby gems.",
        },
        trigger: null,
      });
      setToast({ visible: true, message: "Notifications enabled", type: "success" });
    } catch {
      setToast({ visible: true, message: "Could not enable notifications.", type: "error" });
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <HeaderBar title="Settings" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Account & Security */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Account & Security</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change password"
            onPress={() => setPasswordSheetVisible(true)}
            style={styles.row}
          >
            <Feather name="key" size={18} color={Colors.forestGreen} />
            <Text style={styles.rowText}>Change password</Text>
            <Feather name="chevron-right" size={18} color={Colors.textMuted} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            onPress={() => (router as any).push("/edit-profile")}
            style={styles.row}
          >
            <Feather name="user" size={18} color={Colors.forestGreen} />
            <Text style={styles.rowText}>Edit profile details</Text>
            <Feather name="chevron-right" size={18} color={Colors.textMuted} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Verify biometric lock"
            onPress={handleBiometricVerify}
            style={styles.row}
          >
            <Feather name="shield" size={18} color={Colors.forestGreen} />
            <Text style={styles.rowText}>Verify identity (Biometric)</Text>
            <Feather name="chevron-right" size={18} color={Colors.textMuted} />
          </Pressable>

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowText}>Private account</Text>
              <Text style={styles.subText}>Limit location visibility on new posts</Text>
            </View>
            <Switch
              value={privateAccount}
              onValueChange={setPrivateAccount}
              trackColor={{ false: Colors.border, true: Colors.sageGreen }}
              thumbColor={privateAccount ? Colors.forestGreen : Colors.surface}
            />
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Verify biometric lock"
            onPress={handleBiometricVerify}
            style={styles.row}
          >
            <Feather name="shield" size={18} color={Colors.forestGreen} />
            <Text style={styles.rowText}>Verify identity (Biometric)</Text>
            <Feather name="chevron-right" size={18} color={Colors.textMuted} />
          </Pressable>

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowText}>Push notifications</Text>
              <Text style={styles.subText}>Likes, comments, new followers & replies</Text>
            </View>
            <Switch
              value={pushNotifications}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: Colors.border, true: Colors.sageGreen }}
              thumbColor={pushNotifications ? Colors.forestGreen : Colors.surface}
            />
          </View>
        </View>

        {/* FAQs */}
        <View style={styles.card}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle FAQs"
            onPress={() => setShowFaqs((v) => !v)}
            style={styles.row}
          >
            <Feather name="help-circle" size={18} color={Colors.forestGreen} />
            <Text style={styles.rowText}>Frequently Asked Questions</Text>
            <Feather name={showFaqs ? "chevron-up" : "chevron-down"} size={18} color={Colors.textMuted} />
          </Pressable>
          {showFaqs ? (
            <View style={styles.accordionBody}>
              {faqs.length === 0 ? (
                <Text style={styles.subText}>No FAQs available right now.</Text>
              ) : (
                faqs.map((faq, idx) => (
                  <View key={idx} style={styles.faqItem}>
                    <Text style={styles.faqQ}>{faq.question}</Text>
                    <Text style={styles.subText}>{faq.answer}</Text>
                  </View>
                ))
              )}
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle Policies"
            onPress={() => setShowPolicies((v) => !v)}
            style={styles.row}
          >
            <Feather name="file-text" size={18} color={Colors.forestGreen} />
            <Text style={styles.rowText}>Privacy & Legal Policies</Text>
            <Feather
              name={showPolicies ? "chevron-up" : "chevron-down"}
              size={18}
              color={Colors.textMuted}
            />
          </Pressable>
          {showPolicies ? (
            <View style={styles.accordionBody}>
              {policies.length === 0 ? (
                <Text style={styles.subText}>Standard privacy and community terms apply.</Text>
              ) : (
                policies.map((pol, idx) => (
                  <View key={idx} style={styles.faqItem}>
                    <Text style={styles.faqQ}>{pol.title}</Text>
                    <Text style={styles.subText}>{pol.content}</Text>
                  </View>
                ))
              )}
            </View>
          ) : null}
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerActions}>
          <AppButton label="Log out" variant="secondary" onPress={handleLogout} />
          <AppButton label="Deactivate Account" variant="danger" onPress={handleDeleteAccount} />
        </View>
      </ScrollView>

      <BottomSheet
        visible={passwordSheetVisible}
        onClose={() => setPasswordSheetVisible(false)}
        title="Change Password"
      >
        <View style={styles.sheetBody}>
          <AppInput
            label="Current password"
            secureTextEntry
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />
          <AppInput
            label="New password"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <AppInput
            label="Confirm new password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          {pwError ? <Text style={styles.errorText}>{pwError}</Text> : null}
          <AppButton label="Update Password" loading={changingPw} onPress={handleChangePassword} />
        </View>
      </BottomSheet>

      <Toast
        visible={toast.visible}
        message={toast.message}
        variant={toast.type}
        onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  card: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.card,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.half,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    minHeight: 48,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  rowText: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: "600",
    flex: 1,
  },
  subText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 52,
    gap: Spacing.two,
  },
  accordionBody: {
    paddingVertical: Spacing.one,
    gap: Spacing.two,
  },
  faqItem: {
    gap: 2,
  },
  faqQ: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  dangerActions: {
    gap: Spacing.two,
  },
  sheetBody: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.two,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
  },
});
