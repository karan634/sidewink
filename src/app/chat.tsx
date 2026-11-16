import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Field, Screen } from "../components/ui";
import { companionById, outfitOf } from "../data";
import { useApp } from "../store";
import { colors, font, limits } from "../theme";

export default function Chat() {
  const companionName = useApp((state) => state.companionName);
  const companionId = useApp((state) => state.companionId);
  const messages = useApp((state) => state.messages);
  const display = useApp((state) => state.display);
  const plus = useApp((state) => state.plus);
  const messagesToday = useApp((state) => state.messagesToday);
  const sendMessage = useApp((state) => state.sendMessage);
  const sendPicture = useApp((state) => state.sendPicture);
  const [text, setText] = useState("");
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const insets = useSafeAreaInsets();
  const hero = companionById(companionId).hero;
  const full = display === "full";
  const capped = !plus && messagesToday >= limits.freeMessages;
  const canSend = text.trim().length > 0;

  useEffect(() => {
    const timer = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 40);
    return () => clearTimeout(timer);
  }, [messages.length]);

  function send() {
    if (!canSend) return;
    const value = text;
    setText("");
    sendMessage(value);
  }

  return (
    <Screen wash={false} background={colors.mist} edges={["bottom"]}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={[styles.banner, !full && styles.bannerQuiet, { paddingTop: insets.top + 14 }]}>
          {full ? (
            <View style={styles.portraitSlot} pointerEvents="none">
              <View style={styles.portraitFrame}>
                <Image source={hero} style={styles.portrait} contentFit="cover" contentPosition="top" />
                <LinearGradient
                  colors={["rgba(215,232,252,0)", "rgba(215,232,252,0.2)", colors.mist]}
                  locations={[0.2, 0.55, 1]}
                  style={styles.fade}
                />
                <LinearGradient
                  colors={[colors.mist, "rgba(215,232,252,0)"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.fadeLeft}
                />
                <LinearGradient
                  colors={["rgba(215,232,252,0)", colors.mist]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.fadeRight}
                />
              </View>
            </View>
          ) : null}
          <View style={styles.toolbar}>
            <Pressable accessibilityLabel="Profile" onPress={() => router.push("/profile")} style={styles.namePill}>
              <Text numberOfLines={1} style={styles.nameText}>
                {companionName}
              </Text>
              <Ionicons name="chevron-forward" size={15} color={colors.navy} />
            </Pressable>
            <View style={styles.toolbarActions}>
              <Pressable accessibilityLabel="Call" onPress={() => router.push("/call")} style={styles.round}>
                <Ionicons name="call" size={16} color={colors.white} />
              </Pressable>
              <Pressable accessibilityLabel="Settings" onPress={() => router.push("/settings")} style={styles.round}>
                <Ionicons name="ellipsis-horizontal" size={18} color={colors.white} />
              </Pressable>
            </View>
          </View>
        </View>

        <ScrollView
          ref={scroll}
          style={styles.fill}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((message) => {
            const mine = message.from === "you";
            const image = message.image
              ? outfitOf(message.image.companionId, message.image.outfitId).image
              : undefined;
            return (
              <View key={message.id} style={[styles.bubbleWrap, mine && styles.bubbleWrapMine, image ? styles.cardWrap : null]}>
                {image ? (
                  <View style={styles.card}>
                    <Image source={image} style={styles.shot} contentFit="cover" contentPosition="top" />
                    <Text style={styles.caption}>{message.text}</Text>
                  </View>
                ) : (
                  <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                    <Text style={[styles.bubbleText, mine && styles.mineText]}>{message.text}</Text>
                  </View>
                )}
                {message.kept ? (
                  <Pressable onPress={() => router.push("/memories")}>
                    <Text style={styles.kept}>Kept · {message.kept}</Text>
                  </Pressable>
                ) : null}
              </View>
            );
          })}
        </ScrollView>

        {capped ? (
          <Pressable onPress={() => router.push("/plus")} style={styles.cap}>
            <Text style={styles.capText}>Today's 25 are used. Plus keeps the longer talks.</Text>
          </Pressable>
        ) : null}

        <View style={styles.composer}>
          <Pressable accessibilityLabel="Today's picture" onPress={() => sendPicture()} hitSlop={8}>
            <Ionicons name="add" size={24} color={colors.navy} />
          </Pressable>
          <View style={styles.divider} />
          <Pressable accessibilityLabel="Start a call" onPress={() => router.push("/call")} hitSlop={8}>
            <Ionicons name="mic-outline" size={20} color={colors.navy} />
          </Pressable>
          <Field
            value={text}
            onChangeText={setText}
            placeholder={`Message ${companionName}`}
            placeholderTextColor="#8EA0B8"
            onSubmitEditing={send}
            returnKeyType="send"
            style={styles.input}
          />
          <Pressable accessibilityLabel="Send" onPress={send} disabled={!canSend} style={styles.send}>
            <Ionicons name="paper-plane" size={16} color={colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  banner: { height: 246, paddingHorizontal: 16 },
  bannerQuiet: { height: 78 },
  portraitSlot: { position: "absolute", top: 0, left: 0, right: 0, height: 240, alignItems: "center" },
  portraitFrame: { width: 360, height: 240, overflow: "hidden" },
  portrait: { width: 360, height: 250, zIndex: 0 },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 130, zIndex: 1 },
  fadeLeft: { position: "absolute", top: 0, bottom: 0, left: 0, width: 72, zIndex: 1 },
  fadeRight: { position: "absolute", top: 0, bottom: 0, right: 0, width: 72, zIndex: 1 },
  toolbar: { zIndex: 2, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  namePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    maxWidth: "62%",
    height: 36,
    paddingLeft: 14,
    paddingRight: 10,
    borderRadius: 18,
    backgroundColor: colors.white,
    shadowColor: "#1B2744",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  nameText: { flexShrink: 1, fontFamily: font.sansSemi, fontSize: 15, color: colors.navy },
  toolbarActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  round: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  messages: { paddingHorizontal: 16, paddingTop: 2, paddingBottom: 14, gap: 12 },
  bubbleWrap: { alignSelf: "flex-start", maxWidth: "78%" },
  bubbleWrapMine: { alignSelf: "flex-end" },
  cardWrap: { maxWidth: "76%" },
  bubble: { borderRadius: 22, paddingHorizontal: 16, paddingVertical: 12 },
  theirs: {
    backgroundColor: colors.white,
    shadowColor: "#1B2744",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  mine: { backgroundColor: colors.navy },
  bubbleText: { fontFamily: font.sansMedium, fontSize: 16, lineHeight: 22, color: colors.navy },
  mineText: { color: colors.white },
  card: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 8,
    paddingBottom: 12,
    shadowColor: "#1B2744",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  shot: { width: 248, height: 210, borderRadius: 16 },
  caption: { marginTop: 10, marginHorizontal: 6, fontFamily: font.sansMedium, fontSize: 16, lineHeight: 22, color: colors.navy },
  kept: { marginTop: 4, marginLeft: 8, fontFamily: font.sansMedium, fontSize: 12, color: colors.muted },
  cap: { marginHorizontal: 16, marginBottom: 8, backgroundColor: colors.white, borderRadius: 14, padding: 10 },
  capText: { fontFamily: font.sansMedium, fontSize: 13, color: colors.navy },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 14,
    marginBottom: 12,
    paddingLeft: 16,
    paddingRight: 6,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.white,
    shadowColor: "#1B2744",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
  },
  divider: { width: 1, height: 22, backgroundColor: "#D3DEEA" },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 0,
    backgroundColor: "transparent",
    paddingHorizontal: 0,
    fontSize: 16,
  },
  send: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
});
