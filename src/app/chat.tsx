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
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Field, Screen } from "../components/ui";
import { lookOf, outfitOf } from "../data";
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
  const replyPending = useApp((state) => state.replyPending);
  const sendVoice = useApp((state) => state.sendVoice);
  const sendPicture = useApp((state) => state.sendPicture);
  const [text, setText] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const elapsedRef = useRef(0);
  const live = useRef(false);
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const framed = Platform.OS === "web" && width >= 540;
  const screenH = framed ? Math.min(height - 36, 844) : height;
  const screenW = framed ? 390 : width;
  const full = display === "full";
  const look = lookOf(companionId, outfitId);
  const band = full
    ? Math.round(Math.min(look.wide ? screenW * (809 / 1942) : screenW * 0.52, screenH * 0.3))
    : 72;
  const portraitH = look.wide ? band : Math.round(band / 0.52);
  const portraitW = look.wide ? screenW : Math.round(portraitH * (864 / 1152));
  const portraitTop = look.wide ? 0 : Math.round(-portraitH * 0.16);
  const sideMask = look.wide
    ? ""
    : (() => {
        const left = (screenW - portraitW) / 2 / screenW;
        const right = left + portraitW / screenW;
        const inset = (right - left) * 0.22;
        const pct = (value: number) => `${(value * 100).toFixed(1)}%`;
        return `linear-gradient(to right, transparent ${pct(left)}, #000 ${pct(left + inset)}, #000 ${pct(right - inset)}, transparent ${pct(right)})`;
      })();
  const capped = !plus && messagesToday >= limits.freeMessages;
  const canSend = text.trim().length > 0 && !replyPending;
  const visible = messages.filter((message) => !message.readyAt || message.readyAt <= now);
  const typingAt = messages.reduce((soon, message) => {
    if (!message.readyAt || message.readyAt <= now) return soon;
    return soon === 0 || message.readyAt < soon ? message.readyAt : soon;
  }, 0);
  const typing = typingAt > 0 || replyPending;

  useEffect(() => {
    if (!typingAt) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.max(0, typingAt - Date.now()));
    return () => clearTimeout(timer);
  }, [typingAt]);

  useEffect(() => {
    const timer = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 40);
    return () => clearTimeout(timer);
  }, [visible.length, typing]);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    if (document.getElementById("sidewink-scroll-style")) return;
    const style = document.createElement("style");
    style.id = "sidewink-scroll-style";
    style.textContent =
      "#sidewink-thread,#sidewink-thread *{scrollbar-width:none;-ms-overflow-style:none}#sidewink-thread::-webkit-scrollbar,#sidewink-thread *::-webkit-scrollbar{display:none;width:0;height:0}";
    document.head.appendChild(style);
  }, []);

  useEffect(() => {
    if (!recording) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const next = (Date.now() - start) / 1000;
      elapsedRef.current = next;
      setElapsed(next);
      if (next >= 60) stopRecording(true);
    }, 80);
    return () => clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    if (!playingId) return;
    const note = messages.find((item) => item.id === playingId)?.voice;
    if (!note) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const ratio = (Date.now() - start) / 1000 / note.seconds;
      if (ratio >= 1) {
        setPlayingId(null);
        setProgress(0);
        return;
      }
      setProgress(ratio);
    }, 80);
    return () => clearInterval(timer);
  }, [playingId, messages]);

  function stopRecording(sendIt: boolean) {
    if (!live.current) return;
    live.current = false;
    const seconds = elapsedRef.current;
    elapsedRef.current = 0;
    setRecording(false);
    setElapsed(0);
    if (sendIt && seconds >= 0.4) sendVoice(seconds);
  }

  function beginRecording() {
    if (capped || live.current) return;
    setPlayingId(null);
    live.current = true;
    elapsedRef.current = 0;
    setElapsed(0);
    setRecording(true);
  }

  function send() {
    if (!canSend) return;
    const value = text;
    if (sendMessage(value).ok) setText("");
  }

  return (
    <Screen wash={false} background={look.wash.mid} edges={["bottom"]} bleed={<ChatWash wash={look.wash} />}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={[styles.banner, { height: band, paddingTop: insets.top + 12 }]}>
          {full ? (
            <View ref={(node) => attachPortraitFade(node, sideMask)} style={[styles.portraitSlot, { height: band }]} pointerEvents="none">
              <Image
                source={look.header}
                style={
                  look.wide
                    ? StyleSheet.absoluteFill
                    : { position: "absolute", width: portraitW, height: portraitH, left: (screenW - portraitW) / 2, top: portraitTop }
                }
                contentFit="cover"
                contentPosition={look.wide ? "center" : "top"}
              />
              {Platform.OS === "web" ? null : (
                <LinearGradient
                  colors={["rgba(231,242,250,0)", look.wash.mid]}
                  locations={[0.2, 1]}
                  style={[styles.fade, { height: Math.round(band * 0.4) }]}
                />
              )}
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
          nativeID="sidewink-thread"
          style={styles.thread}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {visible.map((message) => {
            const mine = message.from === "you";
            if (message.voice) {
              const playing = playingId === message.id;
              return (
                <View key={message.id} style={[styles.bubbleWrap, styles.bubbleWrapMine, styles.voiceWrap]}>
                  <Pressable
                    accessibilityLabel={playing ? "Pause voice message" : "Play voice message"}
                    onPress={() => {
                      setProgress(0);
                      setPlayingId(playing ? null : message.id);
                    }}
                    style={[styles.voice, { width: voiceWidth(message.voice.seconds) }]}
                  >
                    <View style={styles.play}>
                      <Ionicons
                        name={playing ? "pause" : "play"}
                        size={14}
                        color={colors.navy}
                        style={playing ? undefined : styles.playIcon}
                      />
                    </View>
                    <Waveform bars={message.voice.bars} color={colors.white} progress={playing ? progress : 0} />
                    <Text style={styles.voiceTime}>{clock(message.voice.seconds)}</Text>
                  </Pressable>
                  <View style={styles.delivered}>
                    <Ionicons name="checkmark-done" size={14} color="#5C7190" />
                    <Text style={styles.deliveredText}>Delivered</Text>
                  </View>
                </View>
              );
            }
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
          {typing ? <TypingBubble /> : null}
        </ScrollView>

        {capped ? (
          <Pressable onPress={() => router.push("/plus")} style={styles.cap}>
            <Text style={styles.capText}>Today's 25 are used. Plus keeps the longer talks.</Text>
          </Pressable>
        ) : null}

        {recording ? (
          <View style={styles.recording}>
            <Pressable accessibilityLabel="Cancel recording" onPress={() => stopRecording(false)} style={styles.cancel}>
              <Ionicons name="close" size={22} color={colors.navy} />
            </Pressable>
            <View style={styles.recordPill}>
              <View style={styles.dot} />
              <Text style={styles.recordTime}>{clock(elapsed)}</Text>
              <Waveform color="#7E93AD" live tick={elapsed} />
            </View>
            <Pressable accessibilityLabel="Stop recording" onPress={() => stopRecording(true)} style={styles.stop}>
              <View style={styles.stopSquare} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.composer}>
            <Pressable accessibilityLabel="Today's picture" onPress={() => sendPicture()} hitSlop={8}>
              <Ionicons name="add" size={24} color={colors.navy} />
            </Pressable>
            <View style={styles.divider} />
            <Pressable accessibilityLabel="Record a voice message" onPress={beginRecording} hitSlop={8}>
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
        )}
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  thread: {
    flex: 1,
    backgroundColor: "transparent",
    ...(Platform.OS === "web" ? ({ scrollbarWidth: "none" } as object) : null),
  },
  banner: { overflow: "hidden" },
  portraitSlot: { position: "absolute", top: 0, left: 0, right: 0, overflow: "hidden" },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0 },
  toolbar: {
    zIndex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 16,
  },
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
  messages: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12, gap: 12 },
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
  typing: { flexDirection: "row", alignItems: "center", gap: 5, minWidth: 62, paddingVertical: 16 },
  typingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#7B879C" },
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
  voiceWrap: { alignItems: "flex-end", maxWidth: "86%" },
  voice: {
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.navy,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 6,
    paddingRight: 14,
  },
  play: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  playIcon: { marginLeft: 2 },
  voiceTime: { color: colors.white, fontFamily: font.sansSemi, fontSize: 13, minWidth: 36, textAlign: "right" },
  delivered: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4, alignSelf: "flex-end" },
  deliveredText: { fontFamily: font.sansMedium, fontSize: 12, color: "#5C7190" },
  recording: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 14,
    marginBottom: 12,
    height: 56,
  },
  cancel: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1B2744",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  recordPill: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    shadowColor: "#1B2744",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red },
  recordTime: { fontFamily: font.sansSemi, fontSize: 15, color: colors.navy, minWidth: 36 },
  stop: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  stopSquare: { width: 14, height: 14, borderRadius: 3, backgroundColor: colors.white },
  wave: { flex: 1, flexDirection: "row", alignItems: "center", gap: 2, height: 28, overflow: "hidden" },
});

function paintMask(node: unknown, image: string, composite?: { webkit: string; standard: string }) {
  if (Platform.OS !== "web" || !node || typeof node !== "object") return;
  const host = node as HTMLElement & { getNativeScrollRef?: () => HTMLElement };
  const el = host.style ? host : host.getNativeScrollRef?.();
  if (!el?.style) return;
  el.style.setProperty("-webkit-mask-image", image);
  el.style.setProperty("mask-image", image);
  if (composite) {
    el.style.setProperty("-webkit-mask-composite", composite.webkit);
    el.style.setProperty("mask-composite", composite.standard);
  }
  el.style.setProperty("-webkit-mask-repeat", "no-repeat");
  el.style.setProperty("mask-repeat", "no-repeat");
  el.style.setProperty("-webkit-mask-size", "100% 100%");
  el.style.setProperty("mask-size", "100% 100%");
}

function attachPortraitFade(node: unknown, sideMask: string) {
  const vertical = "linear-gradient(to bottom, #000 0%, #000 74%, transparent 94%, transparent 100%)";
  if (!sideMask) {
    paintMask(node, vertical);
    return;
  }
  paintMask(node, `${vertical}, ${sideMask}`, { webkit: "destination-in", standard: "intersect" });
}

function ChatWash({ wash }: { wash: { top: string; mid: string; bottom: string } }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={[wash.top, wash.mid, wash.mid, wash.bottom]}
        locations={[0, 0.24, 0.68, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

function TypingBubble() {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setFrame((value) => (value + 1) % 3), 320);
    return () => clearInterval(timer);
  }, []);
  return (
    <View accessibilityLabel="Typing" accessibilityRole="text" style={styles.bubbleWrap}>
      <View style={[styles.bubble, styles.theirs, styles.typing]}>
        {[0, 1, 2].map((index) => (
          <View
            key={index}
            style={[
              styles.typingDot,
              { opacity: frame === index ? 1 : 0.35, transform: [{ translateY: frame === index ? -2 : 0 }] },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  const remain = whole % 60;
  return `${minutes}:${remain.toString().padStart(2, "0")}`;
}

function voiceWidth(seconds: number) {
  const span = Math.min(60, Math.max(1, seconds));
  return Math.round(168 + ((276 - 168) * (span - 1)) / 59);
}

function Waveform({
  bars,
  color,
  live,
  tick = 0,
  progress = 0,
}: {
  bars?: number[];
  color: string;
  live?: boolean;
  tick?: number;
  progress?: number;
}) {
  const [track, setTrack] = useState(0);
  const count = track > 0 ? Math.max(live ? 16 : 8, Math.floor((track + 2) / 4)) : live ? 24 : bars?.length ?? 28;
  const values = bars
    ? sampleBars(bars, count)
    : Array.from({ length: count }, (_, index) => 0.25 + Math.abs(Math.sin(index * 0.85 + tick * 6)) * 0.75);
  return (
    <View
      style={styles.wave}
      onLayout={(event) => {
        const next = Math.round(event.nativeEvent.layout.width);
        setTrack((current) => (Math.abs(current - next) < 2 ? current : next));
      }}
    >
      {values.map((value, index) => {
        const heard = !live && index / values.length < progress;
        return (
          <View
            key={index}
            style={{
              width: 2,
              height: 4 + value * 16,
              borderRadius: 2,
              backgroundColor: color,
              opacity: progress > 0 ? (heard ? 1 : 0.4) : 0.95,
            }}
          />
        );
      })}
    </View>
  );
}

function sampleBars(source: number[], count: number) {
  if (count <= 1 || source.length === count) return source.slice(0, Math.max(count, 1));
  return Array.from({ length: count }, (_, index) => {
    const at = (index / (count - 1)) * (source.length - 1);
    const left = Math.floor(at);
    const right = Math.min(source.length - 1, left + 1);
    const mix = at - left;
    return source[left] * (1 - mix) + source[right] * mix;
  });
}
