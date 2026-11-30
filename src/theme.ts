import { Platform } from "react-native";

const face = (name: string, fallback: string) => (Platform.OS === "web" ? `${name}, ${fallback}` : name);

export const colors = {
  desk: "#E6EEF7",
  mist: "#D7E8FC",
  hourTop: "#86A6CE",
  hourSky: "#B7D6F3",
  hourPowder: "#E4F3FE",
  hourLower: "#C9E4F8",
  hourDeep: "#8FB8E6",
  hourEdge: "#5A80B0",
  bg: "#F7F9FC",
  washTop: "#E7F1FB",
  washBottom: "#F8FAFD",
  navy: "#1B2744",
  ink: "#1B2744",
  muted: "#7B879C",
  faint: "#A3AEC2",
  line: "#E6EDF5",
  white: "#FFFFFF",
  red: "#E5484D",
  icon: "#E8F0FA",
  example: "#E8F0FA",
  scrim: "rgba(15, 23, 42, 0.45)",
};

export const font = {
  serif: face("Newsreader_500Medium", "Georgia, serif"),
  serifSemi: face("Newsreader_600SemiBold", "Georgia, serif"),
  sans: face("Manrope_400Regular", "system-ui, sans-serif"),
  sansMedium: face("Manrope_500Medium", "system-ui, sans-serif"),
  sansSemi: face("Manrope_600SemiBold", "system-ui, sans-serif"),
  sansBold: face("Manrope_700Bold", "system-ui, sans-serif"),
};

export const limits = {
  freeMessages: 25,
  freeImages: 1,
  plusImages: 5,
  freeCallSeconds: 60,
  plusCallSeconds: 180,
};

export const prices = {
  monthly: "$7.99",
  yearly: "$59.99",
};
