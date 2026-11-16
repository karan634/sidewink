import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Button, Screen } from "../components/ui";
import { companions } from "../data";
import { colors, font } from "../theme";

export default function Welcome() {
  return (
    <Screen
      wash={false}
      status="light"
      background="#142033"
      bleed={
        <View style={StyleSheet.absoluteFill}>
          <Image source={companions[0].face} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" />
          <LinearGradient
            colors={["rgba(20,32,51,0)", "rgba(20,32,51,0.02)", "rgba(16,24,40,0.62)"]}
            locations={[0, 0.52, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
      }
      footer={<Button tone="light" label="Sign in" onPress={() => router.push("/sign-in")} />}
    >
      <View style={styles.copy}>
        <Text style={styles.brand}>Sidewink</Text>
        <Text style={styles.title}>Meet your companion.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  copy: { flex: 1, justifyContent: "flex-end", paddingHorizontal: 24, paddingBottom: 18 },
  brand: { fontFamily: font.sansSemi, fontSize: 20, color: colors.white, marginBottom: 6, letterSpacing: -0.3 },
  title: { fontFamily: font.serif, fontSize: 40, lineHeight: 44, color: colors.white, maxWidth: 280 },
});
