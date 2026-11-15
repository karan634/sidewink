import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Button, Screen } from "../components/ui";
import { companionById } from "../data";
import { useApp } from "../store";
import { colors, font } from "../theme";

export default function Outfit() {
  const params = useLocalSearchParams<{ edit?: string }>();
  const companionId = useApp((state) => state.companionId);
  const companionName = useApp((state) => state.companionName);
  const outfitId = useApp((state) => state.outfitId);
  const chooseOutfit = useApp((state) => state.chooseOutfit);
  const companion = companionById(companionId);
  const outfit = companion.outfits.find((item) => item.id === outfitId) ?? companion.outfits[0];

  return (
    <Screen
      footer={
        <Button
          label={params.edit === "1" ? "Save" : "Continue"}
          onPress={() => (params.edit === "1" ? router.back() : router.push("/vibe"))}
        />
      }
    >
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Choose an outfit</Text>
        <Text style={styles.sub}>Pick a look for {companionName}.</Text>
        <View style={styles.card}>
          <Image source={outfit.image} style={styles.photo} contentFit="cover" contentPosition="top" />
        </View>
        <Text style={styles.look}>{outfit.name}</Text>
        <View style={styles.thumbs}>
          {companion.outfits.map((item) => (
            <Pressable
              key={item.id}
              accessibilityLabel={item.name}
              onPress={() => chooseOutfit(item.id)}
              style={[styles.thumb, item.id === outfit.id && styles.thumbOn]}
            >
              <Image source={item.image} style={styles.thumbImage} contentFit="cover" contentPosition="top" />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 12 },
  title: { fontFamily: font.serif, fontSize: 34, lineHeight: 38, color: colors.navy },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 8, marginBottom: 16 },
  card: { height: 430, borderRadius: 28, overflow: "hidden", backgroundColor: colors.icon },
  photo: { width: "100%", height: "100%" },
  look: { marginTop: 14, textAlign: "center", fontFamily: font.sansSemi, fontSize: 15, color: colors.navy },
  thumbs: { flexDirection: "row", justifyContent: "center", gap: 10, marginTop: 14 },
  thumb: { width: 58, height: 74, borderRadius: 14, overflow: "hidden", borderWidth: 2, borderColor: "transparent" },
  thumbOn: { borderColor: colors.navy },
  thumbImage: { width: "100%", height: "100%" },
});
