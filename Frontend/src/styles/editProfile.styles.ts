import { StyleSheet } from "react-native";
import { Colors, Spacing, Typography } from "@/constants/theme";

export const editProfileStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  content: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six },
  avatarSection: { alignItems: "center", gap: Spacing.two, paddingVertical: Spacing.two },
  changePhotoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: Spacing.three,
  },
  changePhotoText: { ...Typography.label, color: Colors.forestGreen },
  errorText: { ...Typography.caption, color: Colors.error },
});
