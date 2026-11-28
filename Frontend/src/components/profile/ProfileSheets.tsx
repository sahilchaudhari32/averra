import Feather from "@expo/vector-icons/Feather";
import React from "react";
import { Pressable, Text, View } from "react-native";

import { AppButton, BottomSheet } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { Post } from "@/services/postService";
import { profileStyles as styles } from "@/styles/profile.styles";

const MENU_ITEMS = [
  { label: "Edit Profile", icon: "edit-2", route: "/edit-profile" },
  { label: "Settings & Legal", icon: "settings", route: "/settings" },
  { label: "Notifications", icon: "bell", route: "/notifications" },
  { label: "Saved Collections", icon: "bookmark", route: "/saved" },
  { label: "Messages", icon: "message-circle", route: "/messages" },
];

interface ProfileSheetsProps {
  menuVisible: boolean;
  onCloseMenu: () => void;
  onNavigate: (route: string) => void;
  onLogout: () => void;
  postTarget: Post | null;
  onClosePostMenu: () => void;
  onViewPost: (id: string) => void;
  onSharePost: (post: Post) => void;
  onDeletePost: (post: Post) => void;
}

export function ProfileSheets({
  menuVisible, onCloseMenu, onNavigate, onLogout,
  postTarget, onClosePostMenu, onViewPost, onSharePost, onDeletePost,
}: ProfileSheetsProps) {
  return (
    <>
      <BottomSheet visible={menuVisible} onClose={onCloseMenu} title="Menu">
        <View style={styles.menuList}>
          {MENU_ITEMS.map((item) => (
            <Pressable
              key={item.route}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() => { onCloseMenu(); onNavigate(item.route); }}
              style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
            >
              <Feather name={item.icon as any} size={18} color={Colors.textPrimary} />
              <Text style={styles.menuRowText}>{item.label}</Text>
              <Feather name="chevron-right" size={18} color={Colors.textMuted} />
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" accessibilityLabel="Log out" onPress={onLogout} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
            <Feather name="log-out" size={18} color={Colors.error} />
            <Text style={[styles.menuRowText, { color: Colors.error }]}>Log out</Text>
          </Pressable>
        </View>
      </BottomSheet>

      <BottomSheet visible={Boolean(postTarget)} onClose={onClosePostMenu} title={postTarget?.title || "Post options"}>
        <View style={styles.menuList}>
          {postTarget ? (
            <>
              <AppButton label="View post" variant="secondary" onPress={() => { const id = postTarget._id; onClosePostMenu(); onViewPost(id); }} />
              <AppButton label="Share" variant="secondary" onPress={() => onSharePost(postTarget)} />
              <AppButton label="Delete post" variant="danger" onPress={() => onDeletePost(postTarget)} />
            </>
          ) : null}
        </View>
      </BottomSheet>
    </>
  );
}
