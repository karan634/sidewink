export type Vibe = "friendly" | "flirty" | "romantic";
export type MemoryGroup = "interests" | "people" | "routines";
export type VoiceId = "soft" | "clear" | "low";
export type DisplayMode = "full" | "compact";
export type Provider = "" | "email" | "apple" | "google";
export type Plan = "monthly" | "yearly";

export type Memory = {
  id: string;
  group: MemoryGroup;
  text: string;
  source: "onboarding" | "chat" | "you";
};

export type Outfit = {
  id: string;
  name: string;
  image: number;
};

export type Companion = {
  id: string;
  name: string;
  line: string;
  hero: number;
  outfits: Outfit[];
};

export const companions: Companion[] = [
  {
    id: "mira",
    name: "Mira",
    line: "Stays close and remembers the small things.",
    hero: require("../assets/companions/mira-hero.jpg"),
    outfits: [
      { id: "knit", name: "Grey knit", image: require("../assets/companions/mira-smile.jpg") },
      { id: "black", name: "Black top", image: require("../assets/companions/mira-black.jpg") },
      { id: "cream", name: "Cream shirt", image: require("../assets/companions/mira-cream.jpg") },
      { id: "navy", name: "Navy sweater", image: require("../assets/companions/mira-navy.jpg") },
    ],
  },
  {
    id: "noor",
    name: "Noor",
    line: "Bright, direct, easy to sit with.",
    hero: require("../assets/companions/noor.jpg"),
    outfits: [{ id: "cream", name: "Cream shirt", image: require("../assets/companions/noor.jpg") }],
  },
  {
    id: "julian",
    name: "Julian",
    line: "Steady, warm, doesn't fill the silence.",
    hero: require("../assets/companions/julian.jpg"),
    outfits: [{ id: "blue", name: "Blue shirt", image: require("../assets/companions/julian.jpg") }],
  },
];

export const interests = [
  "Movies & TV",
  "Music",
  "Travel",
  "Food & Cooking",
  "Books",
  "Games",
  "Fitness",
  "Art & Creativity",
  "Tech",
  "Life & Relationships",
];

export const vibes: { id: Vibe; label: string; blurb: string; example: string }[] = [
  {
    id: "friendly",
    label: "Friendly",
    blurb: "Warm, supportive, and easy to talk to.",
    example: "How was your day? I'm glad you showed up.",
  },
  {
    id: "flirty",
    label: "Flirty",
    blurb: "Playful, teasing, and a little bold.",
    example: "You took your time. I noticed.",
  },
  {
    id: "romantic",
    label: "Romantic",
    blurb: "More intimate, affectionate, and emotionally close.",
    example: "I've been thinking about you too. It just feels good to be in a chat with you.",
  },
];

export const voices: { id: VoiceId; label: string; detail: string; pitch: number; rate: number }[] = [
  { id: "soft", label: "Soft", detail: "A little slower, a little closer.", pitch: 1.12, rate: 0.92 },
  { id: "clear", label: "Clear", detail: "The everyday voice.", pitch: 1, rate: 1 },
  { id: "low", label: "Low", detail: "Quieter. Less performance.", pitch: 0.86, rate: 0.96 },
];

export const memoryGroups: { id: MemoryGroup; label: string; detail: string; icon: "sparkles-outline" | "people-outline" | "calendar-outline" }[] = [
  {
    id: "interests",
    label: "Interests",
    detail: "The topics, hobbies, and activities you enjoy.",
    icon: "sparkles-outline",
  },
  {
    id: "people",
    label: "People",
    detail: "The important people in your life.",
    icon: "people-outline",
  },
  {
    id: "routines",
    label: "Routines",
    detail: "Your habits, schedule, and the things you try to keep up.",
    icon: "calendar-outline",
  },
];

export function companionById(id: string) {
  return companions.find((item) => item.id === id) ?? companions[0];
}

export function outfitOf(companionId: string, outfitId: string) {
  const companion = companionById(companionId);
  return companion.outfits.find((item) => item.id === outfitId) ?? companion.outfits[0];
}

export function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function todayKey() {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
