import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { BackButton, Button, Field, Screen } from "../components/ui";
import { MemoryGroup, memoryGroups } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function MemoryForm() {
  const params = useLocalSearchParams<{ group?: string }>();
  const group = isGroup(params.group) ? params.group : undefined;
  const memories = useApp((state) => state.memories);
  const addMemory = useApp((state) => state.addMemory);
  const updateMemory = useApp((state) => state.updateMemory);
  const deleteMemory = useApp((state) => state.deleteMemory);
  const [target, setTarget] = useState<MemoryGroup>(group ?? "routines");
  const [draft, setDraft] = useState("");
  const visible = memories.filter((item) => (group ? item.group === group : true));
  const heading = memoryGroups.find((item) => item.id === group)?.label ?? "Manage memories";

  function add() {
    if (!draft.trim()) return;
    addMemory(group ?? target, draft);
    setDraft("");
  }

  return (
    <Screen
      footer={
        <View style={{ gap: 10 }}>
          {!group ? (
            <View style={styles.picks}>
              {memoryGroups.map((item) => (
                <Pressable key={item.id} onPress={() => setTarget(item.id)} style={[styles.pick, target === item.id && styles.pickOn]}>
                  <Text style={[styles.pickText, target === item.id && styles.pickTextOn]}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          <Field value={draft} onChangeText={setDraft} placeholder="Add a line to keep" onSubmitEditing={add} />
          <Button label="Add" onPress={add} disabled={!draft.trim()} />
        </View>
      }
    >
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <BackButton />
        <Text style={styles.title}>{heading}</Text>
        <Text style={styles.sub}>Edit any line. {visible.length === 0 ? "Nothing kept here yet." : "These stay on this device."}</Text>
        <View style={styles.list}>
          {visible.map((item) => (
            <MemoryRow
              key={item.id}
              text={item.text}
              label={group ? undefined : memoryGroups.find((entry) => entry.id === item.group)?.label}
              onSave={(value) => updateMemory(item.id, value)}
              onDelete={() => deleteMemory(item.id)}
            />
          ))}
        </View>
        <Pressable onPress={() => router.back()} style={styles.done}>
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

function MemoryRow({
  text,
  label,
  onSave,
  onDelete,
}: {
  text: string;
  label?: string;
  onSave: (value: string) => void;
  onDelete: () => void;
}) {
  const [value, setValue] = useState(text);
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        {label ? <Text style={styles.group}>{label}</Text> : null}
        <Field value={value} onChangeText={setValue} onEndEditing={() => onSave(value)} style={styles.inline} />
      </View>
      <Pressable accessibilityLabel="Delete memory" onPress={onDelete} hitSlop={8}>
        <Ionicons name="trash-outline" size={18} color={colors.muted} />
      </Pressable>
    </View>
  );
}

function isGroup(value?: string): value is MemoryGroup {
  return value === "interests" || value === "people" || value === "routines";
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 20 },
  title: { fontFamily: font.serif, fontSize: 34, color: colors.navy, marginTop: 8 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 8, marginBottom: 16 },
  list: { gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  group: { fontFamily: font.sansMedium, fontSize: 11, color: colors.muted, marginBottom: 4, marginLeft: 4 },
  inline: { backgroundColor: colors.white },
  done: { alignSelf: "center", marginTop: 16 },
  doneText: { fontFamily: font.sansMedium, color: colors.muted },
  picks: { flexDirection: "row", gap: 8 },
  pick: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.white },
  pickOn: { backgroundColor: colors.navy },
  pickText: { fontFamily: font.sansMedium, fontSize: 12, color: colors.navy },
  pickTextOn: { color: colors.white },
});
