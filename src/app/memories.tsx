import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { BackButton, Button, Screen } from "../components/ui";
import { memoryGroups } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Memories() {
  const name = useApp((state) => state.companionName);
  const memories = useApp((state) => state.memories);

  return (
    <Screen footer={<Button label="Manage memories" onPress={() => router.push("/memory-form")} />}>
      <ScrollView contentContainerStyle={styles.page}>
        <BackButton />
        <Text style={styles.title}>Shared memories</Text>
        <Text style={styles.sub}>Things {name} remembers about you for more natural, personal chats.</Text>
        <View style={styles.list}>
          {memoryGroups.map((group) => {
            const count = memories.filter((item) => item.group === group.id).length;
            return (
              <Pressable
                key={group.id}
                accessibilityRole="button"
                onPress={() => router.push(`/memory-form?group=${group.id}`)}
                style={styles.row}
              >
                <View style={styles.icon}>
                  <Ionicons name={group.icon} size={18} color={colors.navy} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>{group.label}</Text>
                  <Text style={styles.rowDetail}>{count ? `${count} kept · ${group.detail}` : group.detail}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.faint} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 20 },
  title: { fontFamily: font.serif, fontSize: 34, lineHeight: 38, color: colors.navy, marginTop: 8 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 8, marginBottom: 18 },
  list: { gap: 10 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 14,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.icon,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy },
  rowDetail: { fontFamily: font.sans, fontSize: 13, lineHeight: 18, color: colors.muted, marginTop: 2 },
});
