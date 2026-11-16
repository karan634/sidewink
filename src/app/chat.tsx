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
        <View style={[styles.banner, !full && styles.bannerQuiet, full && { paddingTop: insets.top + 10 }]}>
          {full ? (
            <>
              <Image source={hero} style={styles.portrait} contentFit="cover" contentPosition="top" />
              <LinearGradient
                colors={["rgba(231,238,246,0)", colors.mist]}
                style={styles.fade}
              />
            </>
          ) : null}
          <View style={styles.bannerTop}>
            <Text style={styles.brand}>Sidewink</Text>
            <View style={styles.bannerActions}>
              <Pressable accessibilityLabel="Call" hitSlop={8} onPress={() => router.push("/call")}>
                <Ionicons name="call-outline" size={20} color={colors.navy} />
              </Pressable>
              <Pressable accessibilityLabel="Settings" hitSlop={8} onPress={() => router.push("/settings")}>
                <Ionicons name="ellipsis-horizontal" size={22} color={colors.navy} />
              </Pressable>
            </View>
          </View>
          <Pressable onPress={() => router.push("/profile")} style={styles.who}>
            <Text style={styles.whoText}>
              {companionName}
              <Text style={styles.whoRole}> · AI companion</Text>
            </Text>
          </Pressable>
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
              <View key={message.id} style={[styles.bubbleWrap, mine && styles.bubbleWrapMine]}>
                <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                  {image ? <Image source={image} style={styles.shot} contentFit="cover" contentPosition="top" /> : null}
                  <Text style={[styles.bubbleText, mine && styles.mineText]}>{message.text}</Text>
                </View>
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
          <Pressable accessibilityLabel="Today's picture" onPress={() => sendPicture()} style={styles.plus}>
            <Ionicons name="add" size={22} color={colors.navy} />
          </Pressable>
          <Pressable accessibilityLabel="Call" onPress={() => router.push("/call")} hitSlop={6}>
            <Ionicons name="mic-outline" size={20} color={colors.navy} />
          </Pressable>
          <Field
            value={text}
            onChangeText={setText}
            placeholder={`Message ${companionName}`}
            onSubmitEditing={send}
            returnKeyType="send"
            style={styles.input}
          />
          <Pressable accessibilityLabel="Send" onPress={send} disabled={!canSend} hitSlop={6}>
            <Ionicons name="paper-plane-outline" size={20} color={canSend ? colors.navy : colors.faint} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  banner: { height: 318, paddingHorizontal: 18, justifyContent: "flex-start", overflow: "hidden" },
  bannerQuiet: { height: 92, paddingTop: 12 },
  portrait: {
    position: "absolute",
    top: 0,
    left: 0,
    right: -150,
    bottom: 0,
  },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 110 },
  bannerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: {
    fontFamily: font.sansSemi,
    fontSize: 22,
    color: colors.navy,
    letterSpacing: -0.4,
    textShadowColor: "rgba(255,255,255,0.85)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  bannerActions: { flexDirection: "row", alignItems: "center", gap: 16 },
  who: { marginTop: 2 },
  whoText: {
    fontFamily: font.sansSemi,
    fontSize: 14,
    color: colors.navy,
    textShadowColor: "rgba(255,255,255,0.9)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  whoRole: { fontFamily: font.sans, color: colors.muted },
  messages: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 12, gap: 10 },
  bubbleWrap: { alignSelf: "flex-start", maxWidth: "78%" },
  bubbleWrapMine: { alignSelf: "flex-end" },
  bubble: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12 },
  theirs: {
    backgroundColor: colors.white,
    shadowColor: "#1B2744",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  mine: { backgroundColor: colors.navy },
  bubbleText: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.navy },
  mineText: { color: colors.white },
  shot: { width: 168, height: 200, borderRadius: 14, marginBottom: 8 },
  kept: { marginTop: 4, marginLeft: 6, fontFamily: font.sansMedium, fontSize: 12, color: colors.muted },
  cap: { marginHorizontal: 16, marginBottom: 8, backgroundColor: colors.white, borderRadius: 14, padding: 10 },
  capText: { fontFamily: font.sansMedium, fontSize: 13, color: colors.navy },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 14,
    marginBottom: 10,
    paddingLeft: 6,
    paddingRight: 14,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.white,
    shadowColor: "#1B2744",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
  },
  plus: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.icon,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 0,
    backgroundColor: "transparent",
    paddingHorizontal: 0,
  },
});
