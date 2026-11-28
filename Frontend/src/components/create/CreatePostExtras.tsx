import React from "react";
import { Switch, Text, View } from "react-native";

import { AppButton, AppChip, AppInput } from "@/components/ui";
import { Colors, Spacing } from "@/constants/theme";
import { createStyles as styles } from "@/styles/create.styles";

export const POST_CATEGORIES = [
  { id: "nature", label: "Nature" },
  { id: "waterfalls", label: "Waterfalls" },
  { id: "mountains", label: "Mountains" },
  { id: "beaches", label: "Beaches" },
  { id: "lakes", label: "Lakes" },
  { id: "adventure", label: "Adventure" },
  { id: "historical", label: "Historical" },
  { id: "cultural", label: "Cultural" },
  { id: "food", label: "Food" },
  { id: "photography", label: "Photography" },
  { id: "wildlife", label: "Wildlife" },
  { id: "spiritual", label: "Spiritual" },
];

const LOCATION_PRIVACY_OPTIONS = [
  { id: "public_exact", label: "Exact" },
  { id: "public_approximate", label: "Approximate" },
  { id: "private", label: "Hidden" },
];

interface CreatePostExtrasProps {
  category: string;
  onSelectCategory: (id: string) => void;
  tagInput: string;
  onChangeTagInput: (text: string) => void;
  tags: string[];
  onAddTag: () => void;
  onRemoveTag: (tag: string) => void;
  bestTime: string;
  onChangeBestTime: (v: string) => void;
  includedText: string;
  onChangeIncludedText: (v: string) => void;
  notIncludedText: string;
  onChangeNotIncludedText: (v: string) => void;
  safetyText: string;
  onChangeSafetyText: (v: string) => void;
  isHiddenGem: boolean;
  onChangeHiddenGem: (v: boolean) => void;
  isPublicPost: boolean;
  onChangePublicPost: (v: boolean) => void;
  locationPrivacy: string;
  onChangeLocationPrivacy: (v: string) => void;
}

export function CreatePostExtras(props: CreatePostExtrasProps) {
  return (
    <>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Category</Text>
        <View style={styles.chipGrid}>
          {POST_CATEGORIES.map((cat) => (
            <AppChip key={cat.id} label={cat.label} selected={props.category === cat.id} onPress={() => props.onSelectCategory(cat.id)} />
          ))}
        </View>
        <Text style={styles.sectionTitle}>Tags ({props.tags.length}/10)</Text>
        <View style={styles.tagInputRow}>
          <View style={{ flex: 1 }}>
            <AppInput label="Add tag" placeholder="e.g. sunrise, trek" value={props.tagInput} onChangeText={props.onChangeTagInput} onSubmitEditing={props.onAddTag} />
          </View>
          <AppButton fullWidth={false} size="medium" label="Add" onPress={props.onAddTag} />
        </View>
        {props.tags.length > 0 ? (
          <View style={styles.chipGrid}>
            {props.tags.map((t) => (
              <AppChip key={t} label={`#${t} ×`} selected onPress={() => props.onRemoveTag(t)} />
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Helpful Details (Optional)</Text>
        <AppInput label="Best time to visit" placeholder="e.g. October to February, early morning" value={props.bestTime} onChangeText={props.onChangeBestTime} />
        <AppInput label="What's included (one per line)" placeholder="Local guide, drinking water..." value={props.includedText} onChangeText={props.onChangeIncludedText} multiline />
        <AppInput label="What's not included (one per line)" placeholder="Transport, entry tickets..." value={props.notIncludedText} onChangeText={props.onChangeNotIncludedText} multiline />
        <AppInput label="Safety info (one per line)" placeholder="Slippery rocks after rain..." value={props.safetyText} onChangeText={props.onChangeSafetyText} multiline />
      </View>

      <View style={styles.card}>
        <View style={styles.switchRow}>
          <View style={{ flex: 1, paddingRight: Spacing.two }}>
            <Text style={styles.switchTitle}>Hidden Gem</Text>
            <Text style={styles.switchSub}>This place is not a well-known tourist spot</Text>
          </View>
          <Switch value={props.isHiddenGem} onValueChange={props.onChangeHiddenGem} trackColor={{ false: Colors.border, true: Colors.sageGreen }} thumbColor={props.isHiddenGem ? Colors.forestGreen : Colors.surface} />
        </View>

        <View style={styles.switchRow}>
          <View style={{ flex: 1, paddingRight: Spacing.two }}>
            <Text style={styles.switchTitle}>Public Post</Text>
            <Text style={styles.switchSub}>{props.isPublicPost ? "Visible to all explorers" : "Only visible on your profile"}</Text>
          </View>
          <Switch value={props.isPublicPost} onValueChange={props.onChangePublicPost} trackColor={{ false: Colors.border, true: Colors.sageGreen }} thumbColor={props.isPublicPost ? Colors.forestGreen : Colors.surface} />
        </View>

        <Text style={styles.fieldLabel}>Location privacy</Text>
        <View style={styles.chipGrid}>
          {LOCATION_PRIVACY_OPTIONS.map((opt) => (
            <AppChip key={opt.id} label={opt.label} selected={props.locationPrivacy === opt.id} onPress={() => props.onChangeLocationPrivacy(opt.id)} />
          ))}
        </View>
      </View>
    </>
  );
}
