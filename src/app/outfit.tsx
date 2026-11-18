import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { BackButton, Button, Screen } from "../components/ui";
import { companionById, lookOf } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Outfit() {
  const params = useLocalSearchParams<{ edit?: string }>();
  const editing = params.edit === "1";
  const companionId = useApp((state) => state.companionId);
  const outfitId = useApp((state) => state.outfitId);
  const chooseOutfit = useApp((state) => state.chooseOutfit);
  const markStep = useApp((state) => state.markStep);
  const companion = companionById(companionId);
  const look = lookOf(companionId, outfitId);

  function next() {
    if (editing) {
      router.back();
      return;
    }
    markStep("name");
    router.push("/name");
  }

  return (
    <Screen>
      <View style={styles.page}>
        <View>
          <BackButton onPress={() => (editing ? router.back() : router.replace("/companion"))} />
          <Text style={styles.title}>Pick a look</Text>
          <Text style={styles.sub}>
            Each look changes the hair and the clothes.{"\n"}
            Some looks add glasses or a hat.
          </Text>
        </View>
        <View style={styles.card}>
          <Image
            source={look.preview}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition={look.wide ? "center" : "top"}
          />
          <LinearGradient colors={["transparent", "rgba(12,18,32,0.72)"]} style={styles.fade} />
          <View style={styles.overlay}>
            <Text style={styles.lookName}>
              {look.outfit} · {look.hair}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
              {companion.looks.map((item) => {
                const on = item.id === look.id;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityLabel={`${item.outfit}, ${item.hair}`}
                    accessibilityState={{ selected: on }}
                    onPress={() => chooseOutfit(item.id)}
                    style={[styles.thumb, on && styles.thumbOn]}
                  >
                    <Image source={item.thumb} style={styles.thumbImage} contentFit="cover" contentPosition="top" />
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
        <View style={styles.footer}>
          <Button label={editing ? "Save" : "Continue"} onPress={next} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, minHeight: 0, paddingHorizontal: 22, paddingTop: 8 },
  title: { fontFamily: font.serif, fontSize: 32, lineHeight: 36, color: colors.navy, marginTop: 4 },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.muted, marginTop: 6 },
  card: {
    flex: 1,
    minHeight: 0,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 28,
    overflow: "hidden",
    backgroundColor: colors.navy,
  },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 180 },
  overlay: { position: "absolute", left: 14, right: 14, bottom: 14 },
  lookName: { fontFamily: font.sansSemi, fontSize: 16, color: colors.white, marginBottom: 10 },
  row: { gap: 10 },
  thumb: { width: 64, height: 80, borderRadius: 16, overflow: "hidden", borderWidth: 2, borderColor: "rgba(255,255,255,0.75)" },
  thumbOn: { borderColor: colors.navy },
  thumbImage: { width: "100%", height: "100%" },
  footer: { paddingTop: 8, paddingBottom: 8 },
});
