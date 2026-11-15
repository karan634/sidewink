import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button, Field, Screen } from "../components/ui";
import { callOpener } from "../reply";
import { speakLine, stopSpeaking } from "../speech";
import { useApp } from "../store";
import { outfitOf } from "../data";
import { colors, font, limits } from "../theme";

type Line = { from: "them" | "you"; text: string };

export default function Call() {
  const name = useApp((state) => state.companionName);
  const companionId = useApp((state) => state.companionId);
  const outfitId = useApp((state) => state.outfitId);
  const plus = useApp((state) => state.plus);
  const freeCallUsed = useApp((state) => state.freeCallUsed);
  const callSecondsToday = useApp((state) => state.callSecondsToday);
  const voiceId = useApp((state) => state.voiceId);
  const memories = useApp((state) => state.memories);
  const addExchange = useApp((state) => state.addExchange);
  const recordCall = useApp((state) => state.recordCall);
  const portrait = outfitOf(companionId, outfitId).image;

  const allowance = plus
    ? Math.max(0, limits.plusCallSeconds - callSecondsToday)
    : freeCallUsed
      ? 0
      : limits.freeCallSeconds;
  const blocked = allowance <= 0;

  const [lines, setLines] = useState<Line[]>([]);
  const [draft, setDraft] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [ended, setEnded] = useState(blocked);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const elapsedRef = useRef(0);
  const saved = useRef(false);
  const speakerRef = useRef(true);

  useEffect(() => {
    speakerRef.current = speaker;
  }, [speaker]);

  useEffect(() => {
    if (blocked) return;
    const memory = memories[memories.length - 1]?.text;
    const opener = callOpener(name, memory);
    setLines([{ from: "them", text: opener }]);
    speakLine(opener, voiceId);
    const timer = setInterval(() => {
      elapsedRef.current += 1;
      setElapsed(elapsedRef.current);
      if (elapsedRef.current >= allowance) {
        clearInterval(timer);
        finish();
      }
    }, 1000);
    return () => {
      clearInterval(timer);
      stopSpeaking();
    };
    // The call starts once, with the minute budget from the moment it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (saved.current || elapsedRef.current <= 0) return;
      saved.current = true;
      recordCall(elapsedRef.current);
    };
  }, [recordCall]);

  function finish() {
    if (saved.current || blocked) return;
    saved.current = true;
    recordCall(elapsedRef.current);
    setEnded(true);
    stopSpeaking();
  }

  function interrupt() {
    stopSpeaking();
  }

  function say() {
    const value = draft.trim();
    if (!value || muted || ended) return;
    setDraft("");
    const reply = addExchange(value);
    setLines((current) => [...current, { from: "you", text: value }, { from: "them", text: reply }]);
    if (speakerRef.current) speakLine(reply, voiceId);
  }

  const last = lines[lines.length - 1];

  return (
    <Screen
      wash={false}
      status="light"
      background="#101826"
      bleed={
        <View style={StyleSheet.absoluteFill}>
          <Image source={portrait} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" />
          <LinearGradient
            colors={["rgba(10,16,28,0.25)", "rgba(10,16,28,0.2)", "rgba(8,12,22,0.92)"]}
            locations={[0, 0.4, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
      }
    >
      <View style={styles.page}>
        <Pressable accessibilityLabel="Close call" onPress={() => router.back()} style={styles.close}>
          <Ionicons name="chevron-down" size={26} color={colors.white} />
        </Pressable>
        <View style={styles.center}>
          <Text style={styles.listening}>{ended ? "That's the time." : "Listening..."}</Text>
          {!ended && !blocked ? (
            <Pressable onPress={interrupt}>
              <Text style={styles.interrupt}>Tap to interrupt</Text>
            </Pressable>
          ) : null}
          <Text style={styles.clock}>
            {clock(elapsed)} of {clock(allowance || (plus ? limits.plusCallSeconds : limits.freeCallSeconds))}
          </Text>
        </View>
        <View style={styles.sheet}>
          {blocked ? (
            <View>
              <Text style={styles.blockTitle}>{plus ? "Today's 3 minutes are used." : "That first minute was the free one."}</Text>
              <Text style={styles.blockBody}>
                {plus
                  ? "They start over tomorrow. Nothing rolls over."
                  : "Plus is 3 minutes a day, on this device. The day starts over. Minutes don't roll."}
              </Text>
              {!plus ? <Button label="See Plus" onPress={() => router.push("/plus")} /> : null}
            </View>
          ) : (
            <>
              {last ? (
                <View style={styles.transcript}>
                  <Text style={styles.who}>{last.from === "you" ? "You" : name}</Text>
                  <Text style={styles.said}>{last.text}</Text>
                </View>
              ) : null}
              <View style={styles.wave}>
                {[10, 18, 28, 16, 24, 12, 20].map((height, index) => (
                  <View key={index} style={[styles.bar, { height }]} />
                ))}
              </View>
              {!ended ? (
                <View style={styles.sayRow}>
                  <Field
                    value={draft}
                    onChangeText={setDraft}
                    placeholder={muted ? "Mic is off" : "Say something"}
                    editable={!muted}
                    onSubmitEditing={say}
                    style={styles.say}
                  />
                </View>
              ) : (
                <Button tone="light" label="Back to chat" onPress={() => router.back()} />
              )}
              <View style={styles.controls}>
                <Round icon={muted ? "mic-off" : "mic"} label="Mute" onPress={() => setMuted((value) => !value)} />
                <Pressable accessibilityLabel="End" onPress={finish} style={styles.end}>
                  <Ionicons name="call" size={22} color={colors.white} style={{ transform: [{ rotate: "135deg" }] }} />
                </Pressable>
                <Round
                  icon={speaker ? "volume-high" : "volume-mute"}
                  label="Speaker"
                  onPress={() => {
                    setSpeaker((value) => !value);
                    if (speaker) stopSpeaking();
                  }}
                />
              </View>
            </>
          )}
        </View>
      </View>
    </Screen>
  );
}

function Round({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityLabel={label} onPress={onPress} style={styles.roundWrap}>
      <View style={styles.round}>
        <Ionicons name={icon} size={20} color={colors.white} />
      </View>
      <Text style={styles.roundLabel}>{label}</Text>
    </Pressable>
  );
}

function clock(total: number) {
  const safe = Math.max(0, total);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: "space-between" },
  close: { paddingHorizontal: 18, paddingTop: 8 },
  center: { alignItems: "center", gap: 6 },
  listening: { fontFamily: font.serif, fontSize: 40, color: colors.white },
  interrupt: { fontFamily: font.sans, fontSize: 14, color: "rgba(255,255,255,0.8)" },
  clock: { fontFamily: font.sansMedium, fontSize: 13, color: "rgba(255,255,255,0.75)" },
  sheet: { paddingHorizontal: 18, paddingBottom: 12, gap: 14 },
  transcript: { backgroundColor: "rgba(255,255,255,0.14)", borderRadius: 18, padding: 14 },
  who: { fontFamily: font.sansSemi, fontSize: 12, color: "rgba(255,255,255,0.7)", marginBottom: 4 },
  said: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.white },
  wave: { flexDirection: "row", alignItems: "flex-end", justifyContent: "center", gap: 4, height: 30 },
  bar: { width: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.85)" },
  sayRow: {},
  say: { backgroundColor: "rgba(255,255,255,0.92)" },
  controls: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingHorizontal: 12 },
  roundWrap: { alignItems: "center", width: 72, gap: 6 },
  round: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  roundLabel: { fontFamily: font.sans, fontSize: 12, color: colors.white },
  end: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.red,
    alignItems: "center",
    justifyContent: "center",
  },
  blockTitle: { fontFamily: font.serif, fontSize: 28, lineHeight: 32, color: colors.white, marginBottom: 8 },
  blockBody: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: "rgba(255,255,255,0.85)", marginBottom: 16 },
});
