import { StyleSheet } from "react-native";
import { BorderRadius, Colors, Shadow, Spacing, Typography } from "@/constants/theme";

export const postCardStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.card,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: "hidden",
    ...Shadow.light,
  },
  pressed: {
    opacity: 0.94,
  },
  imageWrap: {
    height: 176,
    backgroundColor: Colors.surfaceMuted,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  gemBadge: {
    position: "absolute",
    top: Spacing.two,
    left: Spacing.two,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.deepForest,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  gemText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textOnPrimary,
  },
  actionsOverlay: {
    position: "absolute",
    top: Spacing.two,
    right: Spacing.two,
    flexDirection: "row",
    gap: Spacing.one,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    padding: Spacing.three,
    gap: Spacing.one,
  },
  title: {
    ...Typography.h3,
    color: Colors.deepForest,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  location: {
    ...Typography.caption,
    color: Colors.textSecondary,
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: Spacing.half,
  },
  providerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    flex: 1,
    paddingRight: Spacing.two,
  },
  providerName: {
    ...Typography.caption,
    color: Colors.textSecondary,
    flex: 1,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  ratingText: {
    ...Typography.caption,
    fontWeight: "700",
    color: Colors.deepForest,
  },
});
