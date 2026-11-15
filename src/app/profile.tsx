import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BackButton, Field, Screen } from "../components/ui";
import { outfitOf } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Profile() {
  const name = useApp((state) => state.companionName);
  const companionId = useApp((state) => state.companionId);
  const outfitId = useApp((state) => state.outfitId);
  const setCompanionName = useApp((state) => state.setCompanionName);
  const portrait = outfitOf(companionId, outfitId).image;
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(name);

  return (
    <Screen wash={false} background={colors.bg}>
      <View style={styles.hero}>
        <Image source={portrait} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" />
        <LinearGradient colors={["rgba(12,18,32,0.15)", "rgba(12,18,32,0.05)", "rgba(12,18,32,0.78)"]} style={StyleSheet.absoluteFill} />
        <View style={styles.heroTop}>
          <BackButton light />
          <Pressable accessibilityLabel="Settings" onPress={() => router.push("/settings")}>
            <Ionicons name="settings-outline" size={22} color={colors.white} />
          </Pressable>
        </View>
        <View style={styles.heroBottom}>
          {renaming ? (
            <Field
              value={draft}
              onChangeText={setDraft}
              autoFocus
              onSubmitEditing={() => {
                setCompanionName(draft);
                setRenaming(false);
              }}
              style={styles.rename}
            />
          ) : (
            <View style={styles.nameRow}>
              <Text style={styles.name}>{name}</Text>
              <Pressable
                accessibilityLabel="Rename"
                onPress={() => {
                  setDraft(name);
                  setRenaming(true);
                }}
              >
                <Ionicons name="pencil" size={16} color={colors.white} />
              </Pressable>
            </View>
          )}
          <Text style={styles.role}>AI companion</Text>
        </View>
      </View>
      <View style={styles.sheet}>
        <Row icon="mic-outline" title="Voice" detail={`Choose ${name}'s voice`} onPress={() => router.push("/voice")} />
        <Row icon="chatbubble-ellipses-outline" title="Conversation style" detail={`Set how ${name} chats with you`} onPress={() => router.push("/vibe?edit=1")} />
        <Row icon="shirt-outline" title="Appearance" detail="Outfit, look, and visual style" onPress={() => router.push("/outfit?edit=1")} />
        <Row icon="book-outline" title="Shared memories" detail="What they keep, and what you can edit" onPress={() => router.push("/memories")} />
      </View>
    </Screen>
  );
}

function Row({ icon, title, detail, onPress }: { icon: keyof typeof Ionicons.glyphMap; title: string; detail: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.row}>
      <View style={styles.icon}>
        <Ionicons name={icon} size={18} color={colors.navy} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowDetail}>{detail}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.faint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { height: 360 },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 4 },
  heroBottom: { flex: 1, justifyContent: "flex-end", paddingHorizontal: 22, paddingBottom: 22 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { fontFamily: font.serif, fontSize: 42, color: colors.white },
  role: { fontFamily: font.sans, fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 2 },
  rename: { backgroundColor: "rgba(255,255,255,0.92)" },
  sheet: { flex: 1, marginTop: -18, backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, gap: 10 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 12,
  },
  icon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.icon, alignItems: "center", justifyContent: "center" },
  rowTitle: { fontFamily: font.sansSemi, fontSize: 15, color: colors.navy },
  rowDetail: { fontFamily: font.sans, fontSize: 12, color: colors.muted, marginTop: 2 },
});
