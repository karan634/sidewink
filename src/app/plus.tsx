import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { BackButton, Button, Screen, TextLink } from "../components/ui";
import { outfitOf, type Plan } from "../data";
import { useApp } from "../store";
import { colors, font, prices } from "../theme";

const plans: { id: Plan; label: string; price: string; note: string }[] = [
  { id: "monthly", label: "Monthly", price: prices.monthly, note: "per month" },
  { id: "yearly", label: "Yearly", price: prices.yearly, note: "per year" },
];

export default function Plus() {
  const plus = useApp((state) => state.plus);
  const plusPlan = useApp((state) => state.plusPlan);
  const purchase = useApp((state) => state.purchase);
  const restore = useApp((state) => state.restore);
  const name = useApp((state) => state.companionName);
  const companionId = useApp((state) => state.companionId);
  const outfitId = useApp((state) => state.outfitId);
  const portrait = outfitOf(companionId, outfitId).image;
  const [plan, setPlan] = useState<Plan>(plusPlan ?? "yearly");
  const [note, setNote] = useState("");

  function buy() {
    purchase(plan);
    setNote("Plus is on for this device. Store billing comes later.");
  }

  function onRestore() {
    setNote(restore() ? "Restored on this device." : "Nothing to restore on this device.");
  }

  const chosen = plans.find((item) => item.id === plan) ?? plans[1];

  return (
    <Screen
      wash={false}
      background={colors.bg}
      footer={
        <>
          <Button label={plus ? "Plus is on" : `Get Plus · ${chosen.price}`} onPress={buy} disabled={plus} />
          <TextLink label="Restore purchases" onPress={onRestore} />
        </>
      }
    >
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.hero}>
          <Image source={portrait} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" />
          <LinearGradient colors={["rgba(12,18,32,0.05)", "rgba(12,18,32,0.72)"]} style={StyleSheet.absoluteFill} />
          <BackButton light />
          <View style={styles.heroCopy}>
            <Text style={styles.kicker}>Sidewink Plus</Text>
            <Text style={styles.heroTitle}>Go deeper with {name}.</Text>
          </View>
        </View>
        <View style={styles.plans}>
          {plans.map((item) => {
            const on = item.id === plan;
            return (
              <Pressable key={item.id} onPress={() => setPlan(item.id)} style={[styles.plan, on && styles.planOn]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.planLabel}>{item.label}</Text>
                  <Text style={styles.planPrice}>
                    {item.price} <Text style={styles.planNote}>{item.note}</Text>
                  </Text>
                </View>
                <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.dot} /> : null}</View>
              </Pressable>
            );
          })}
        </View>
        <Feature title="Voice calls" detail={`3 minutes a day with ${name}. The free call is one minute, once.`} />
        <Feature title="Expanded memory" detail={`${name} keeps the notebook open and uses more of it in the chat.`} />
        <Feature title="Longer chats" detail="The day doesn't cut you off at 25 messages." />
        <Feature title="Pictures" detail="Five a day. Unused pictures don't roll over." />
        <Text style={styles.note}>{note || "Each day starts over. Demo purchase, on this device."}</Text>
      </ScrollView>
    </Screen>
  );
}

function Feature({ title, detail }: { title: string; detail: string }) {
  return (
    <View style={styles.feature}>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDetail}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingBottom: 16 },
  hero: { height: 230, padding: 16, justifyContent: "space-between" },
  heroCopy: { gap: 2 },
  kicker: { fontFamily: font.sansSemi, fontSize: 13, color: "rgba(255,255,255,0.8)" },
  heroTitle: { fontFamily: font.serif, fontSize: 32, lineHeight: 36, color: colors.white },
  plans: { paddingHorizontal: 22, paddingTop: 16, gap: 10 },
  plan: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  planOn: { borderColor: colors.navy },
  planLabel: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy },
  planPrice: { fontFamily: font.sansSemi, fontSize: 15, color: colors.navy, marginTop: 2 },
  planNote: { fontFamily: font.sans, fontSize: 13, color: colors.muted },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#C5CEDD",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOn: { borderColor: colors.navy },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.navy },
  feature: { paddingHorizontal: 22, paddingTop: 16 },
  featureTitle: { fontFamily: font.sansSemi, fontSize: 16, color: colors.navy },
  featureDetail: { fontFamily: font.sans, fontSize: 14, lineHeight: 20, color: colors.muted, marginTop: 2 },
  note: { paddingHorizontal: 22, paddingTop: 18, fontFamily: font.sans, fontSize: 13, lineHeight: 18, color: colors.faint },
});
