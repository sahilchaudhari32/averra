import { StyleSheet } from "react-native";
import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";

export const guidebookStyles = StyleSheet.create({
  container: {
    marginTop: Spacing.five,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: BorderRadius.card,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: Spacing.three,
  },
  titleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    flex: 1,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.deepForest,
    alignItems: "center",
    justifyContent: "center",
  },
  eyebrow: {
    ...Typography.caption,
    color: Colors.forestGreen,
    fontWeight: "700",
    letterSpacing: 0.7,
  },
  title: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginTop: Spacing.three,
    paddingBottom: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  authorText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  sectionsList: {
    marginTop: Spacing.three,
    gap: Spacing.two,
  },
  accordionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    ...Shadow.light,
  },
  accordionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.three,
    minHeight: 48,
    gap: Spacing.two,
  },
  accordionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    flex: 1,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  stepBadgeActive: {
    backgroundColor: Colors.forestGreen,
  },
  sectionTitle: {
    ...Typography.body,
    fontWeight: "600",
    color: Colors.textPrimary,
    flex: 1,
  },
  accordionBody: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.four,
    paddingTop: Spacing.one,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceMuted,
  },
  sectionContent: {
    ...Typography.body,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  pressed: {
    opacity: 0.85,
  },
});
