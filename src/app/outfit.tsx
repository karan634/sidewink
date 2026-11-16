import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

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
      <View style={styles.page}>
        <Text style={styles.title}>Choose an outfit</Text>
        <Text style={styles.sub}>Pick a look for {companionName}.</Text>
        <View style={styles.card}>
          <Image source={outfit.image} style={styles.photo} contentFit="cover" contentPosition="top" />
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
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 8, paddingBottom: 8 },
  title: { fontFamily: font.serif, fontSize: 32, lineHeight: 36, color: colors.navy },
  sub: { fontFamily: font.sans, fontSize: 15, lineHeight: 21, color: colors.muted, marginTop: 6, marginBottom: 14 },
  card: { flex: 1, borderRadius: 28, overflow: "hidden", backgroundColor: colors.icon },
  photo: { width: "100%", height: "100%" },
  thumbs: { position: "absolute", left: 0, right: 0, bottom: 16, flexDirection: "row", justifyContent: "center", gap: 10 },
  thumb: { width: 54, height: 70, borderRadius: 14, overflow: "hidden", borderWidth: 2, borderColor: "rgba(255,255,255,0.75)" },
  thumbOn: { borderColor: colors.white },
  thumbImage: { width: "100%", height: "100%" },
});
