import { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [faqs, setFaqs] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [showFaqs, setShowFaqs] = useState(false);
  const [showPolicies, setShowPolicies] = useState(false);

  useEffect(() => {
    loadInfo();
  }, []);

  const loadInfo = async () => {
    try {
      const [fRes, pRes] = await Promise.all([
        api.get("/faqs"),
        api.get("/policies"),
      ]);
      setFaqs(fRes.data.data || []);
      setPolicies(pRes.data.data || []);
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    (router as any).replace("/login");
  };

  return (
    <View style={styles.screenWrapper}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings & Information</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Brand Mission Card */}
        <View style={styles.brandCard}>
          <View style={styles.brandCardHeader}>
            <Image
              source={require("../../assets/images/averra-mascot.png")}
              style={styles.brandMascot}
              resizeMode="contain"
              accessibilityLabel="AVERRA"
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.brandTitle}>AVERRA</Text>
              <Text style={styles.brandTagline}>Discover Beyond the Ordinary</Text>
            </View>
          </View>
          <Text style={styles.brandDesc}>
            AVERRA connects discerning travelers with authentic local heritage, artisans, culinary masters, and community storytellers across India.
          </Text>
        </View>

        {/* Security & Account */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Account & Security</Text>

          <TouchableOpacity
            style={styles.actionRow}
            onPress={() => (router as any).push("/forgot-password")}
          >
            <Ionicons name="key-outline" size={18} color={Colors.primary} />
            <Text style={styles.actionRowText}>Change or Reset Password</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.actionRow}
            onPress={() => (router as any).push("/profile")}
          >
            <Ionicons name="person-outline" size={18} color={Colors.primary} />
            <Text style={styles.actionRowText}>Manage Profile Information</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* FAQs Section */}
        <View style={styles.sectionCard}>
          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={() => setShowFaqs(!showFaqs)}
          >
            <View style={styles.accordionHeaderLeft}>
              <Ionicons name="help-circle-outline" size={18} color={Colors.primary} />
              <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
            </View>
            <Ionicons
              name={showFaqs ? "chevron-up" : "chevron-down"}
              size={18}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>

          {showFaqs && (
            <View style={styles.accordionContent}>
              {faqs.length === 0 ? (
                <Text style={styles.emptyText}>Loading FAQs...</Text>
              ) : (
                faqs.map((faq, i) => (
                  <View key={i} style={styles.faqItem}>
                    <Text style={styles.faqQuestion}>Q: {faq.question}</Text>
                    <Text style={styles.faqAnswer}>{faq.answer}</Text>
                  </View>
                ))
              )}
            </View>
          )}
        </View>

        {/* Community Policies Section */}
        <View style={styles.sectionCard}>
          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={() => setShowPolicies(!showPolicies)}
          >
            <View style={styles.accordionHeaderLeft}>
              <Ionicons name="document-text-outline" size={18} color={Colors.primary} />
              <Text style={styles.sectionTitle}>Community Policies & Standards</Text>
            </View>
            <Ionicons
              name={showPolicies ? "chevron-up" : "chevron-down"}
              size={18}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>

          {showPolicies && (
            <View style={styles.accordionContent}>
              {policies.length === 0 ? (
                <Text style={styles.emptyText}>Loading policies...</Text>
              ) : (
                policies.map((pol, i) => (
                  <View key={i} style={styles.policyItem}>
                    <Text style={styles.policyTitle}>{pol.title}</Text>
                    <Text style={styles.policyContent}>{pol.content}</Text>
                  </View>
                ))
              )}
            </View>
          )}
        </View>

        {/* App Version Info */}
        <View style={styles.appInfoCard}>
          <Text style={styles.appInfoText}>AVERRA Platform • Version 1.0.0</Text>
          <Text style={styles.appInfoSub}>
            Curated Heritage & Local Insider Discovery • India
          </Text>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color={Colors.error} />
          <Text style={styles.logoutBtnText}>Sign Out of {user?.email}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingTop: 48,
    paddingBottom: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    padding: Spacing.one,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
    maxWidth: 540,
    width: "100%",
    alignSelf: "center",
  },
  brandCard: {
    backgroundColor: Colors.deepForest,
    borderRadius: BorderRadius.large,
    padding: Spacing.four,
    marginBottom: Spacing.three,
  },
  brandCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    marginBottom: Spacing.two,
  },
  brandMascot: {
    width: 48,
    height: 50,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.warmCream,
    letterSpacing: 3,
  },
  brandTagline: {
    fontSize: 12,
    color: Colors.accent,
    fontStyle: "italic",
    marginTop: 2,
  },
  brandDesc: {
    fontSize: 13,
    color: Colors.warmCream,
    lineHeight: 19,
    opacity: 0.95,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.large,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.three,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.two,
    marginTop: Spacing.two,
  },
  actionRowText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    marginLeft: Spacing.two,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.one,
  },
  accordionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  accordionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    flex: 1,
  },
  accordionContent: {
    marginTop: Spacing.three,
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  faqItem: {
    marginBottom: Spacing.three,
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: 4,
  },
  faqAnswer: {
    fontSize: 13,
    color: Colors.text,
    lineHeight: 19,
  },
  policyItem: {
    marginBottom: Spacing.three,
  },
  policyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  policyContent: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  emptyText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  appInfoCard: {
    alignItems: "center",
    paddingVertical: Spacing.three,
  },
  appInfoText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  appInfoSub: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    backgroundColor: Colors.surface,
    padding: Spacing.three,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.errorLight,
    marginTop: Spacing.two,
  },
  logoutBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.error,
  },
});

