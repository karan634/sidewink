import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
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

import { Field, Screen } from "../components/ui";
import { outfitOf } from "../data";
import { useApp } from "../store";
import { colors, font, limits } from "../theme";

export default function Chat() {
  const companionName = useApp((state) => state.companionName);
  const companionId = useApp((state) => state.companionId);
  const outfitId = useApp((state) => state.outfitId);
  const messages = useApp((state) => state.messages);
  const display = useApp((state) => state.display);
  const plus = useApp((state) => state.plus);
  const messagesToday = useApp((state) => state.messagesToday);
  const sendMessage = useApp((state) => state.sendMessage);
  const sendPicture = useApp((state) => state.sendPicture);
  const [text, setText] = useState("");
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const portrait = outfitOf(companionId, outfitId);
  const full = display === "full";
  const capped = !plus && messagesToday >= limits.freeMessages;

  useEffect(() => {
    const timer = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 40);
    return () => clearTimeout(timer);
  }, [messages.length]);

  function send() {
    const value = text;
    setText("");
    sendMessage(value);
  }

  return (
    <Screen wash={false} background={colors.bg}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.brand}>Sidewink</Text>
            <Pressable accessibilityLabel="Settings" hitSlop={8} onPress={() => router.push("/settings")}>
              <Ionicons name="settings-outline" size={20} color={colors.navy} />
            </Pressable>
          </View>
          <Pressable style={styles.who} onPress={() => router.push("/profile")}>
            <Image source={portrait.image} style={styles.avatar} contentFit="cover" contentPosition="top" />
            <View>
              <Text style={styles.name}>{companionName}</Text>
              <Text style={styles.role}>AI companion</Text>
            </View>
          </Pressable>
        </View>
        <View style={styles.thread}>
          {full ? (
            <Image source={portrait.image} style={styles.portrait} contentFit="cover" contentPosition="top" />
          ) : null}
          <ScrollView
            ref={scroll}
            style={{ flex: 1 }}
            contentContainerStyle={[styles.messages, full && styles.messagesFull]}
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
                    {image ? (
                      <Image source={image} style={styles.shot} contentFit="cover" contentPosition="top" />
                    ) : null}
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
        </View>
        {capped ? (
          <Pressable onPress={() => router.push("/plus")} style={styles.cap}>
            <Text style={styles.capText}>Today's 25 are used. Plus keeps the longer talks.</Text>
          </Pressable>
        ) : null}
        <View style={styles.composer}>
          <Pressable accessibilityLabel="Today's picture" onPress={() => sendPicture()} style={styles.round}>
            <Ionicons name="add" size={22} color={colors.navy} />
          </Pressable>
          <Field
            value={text}
            onChangeText={setText}
            placeholder={`Message ${companionName}`}
            onSubmitEditing={send}
            returnKeyType="send"
            style={styles.input}
          />
          <Pressable accessibilityLabel="Call" onPress={() => router.push("/call")} style={styles.round}>
            <Ionicons name="mic-outline" size={20} color={colors.navy} />
          </Pressable>
          <Pressable accessibilityLabel="Send" onPress={send} style={[styles.round, styles.send]}>
            <Ionicons name="arrow-up" size={18} color={colors.white} />
          </Pressable>
        </View>
        <Text style={styles.quota}>{plus ? "Plus" : `${messagesToday} of ${limits.freeMessages} today`}</Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 18, paddingTop: 6 },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { fontFamily: font.sansSemi, fontSize: 15, color: colors.navy },
  who: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21 },
  name: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy },
  role: { fontFamily: font.sans, fontSize: 12, color: colors.muted },
  thread: { flex: 1, marginTop: 8 },
  portrait: {
    position: "absolute",
    right: -10,
    top: 8,
    width: "58%",
    height: "86%",
    borderRadius: 28,
  },
  messages: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  messagesFull: { paddingRight: "38%" },
  bubbleWrap: { alignSelf: "flex-start", maxWidth: "100%" },
  bubbleWrapMine: { alignSelf: "flex-end" },
  bubble: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, maxWidth: 250 },
  theirs: { backgroundColor: colors.white, borderBottomLeftRadius: 6 },
  mine: { backgroundColor: colors.navy, borderBottomRightRadius: 6 },
  bubbleText: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.navy },
  mineText: { color: colors.white },
  shot: { width: 180, height: 220, borderRadius: 14, marginBottom: 8 },
  kept: { marginTop: 4, fontFamily: font.sansMedium, fontSize: 12, color: colors.muted },
  cap: { marginHorizontal: 16, marginBottom: 8, backgroundColor: colors.example, borderRadius: 14, padding: 10 },
  capText: { fontFamily: font.sansMedium, fontSize: 13, color: colors.navy },
  composer: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingBottom: 4 },
  round: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  send: { backgroundColor: colors.navy },
  input: { flex: 1, height: 44, borderRadius: 22 },
  quota: { textAlign: "center", fontFamily: font.sans, fontSize: 11, color: colors.faint, paddingBottom: 6 },
});
