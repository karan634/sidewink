export type Vibe = "friendly" | "flirty" | "romantic";
export type Personality = "warm" | "outgoing" | "playful" | "calm" | "witty" | "thoughtful";
export type UserGender = "female" | "male" | "unspecified";
export type CompanionGender = "female" | "male";
export type SetupStep = "about" | "companion" | "look" | "name" | "style" | "done";
export type MemoryGroup = "interests" | "people" | "routines";
export type VoiceId = "soft" | "clear" | "low";
export type DisplayMode = "full" | "compact";
export type Provider = "" | "register" | "email" | "apple" | "google";
export type Plan = "monthly" | "yearly";

export type Memory = {
  id: string;
  group: MemoryGroup;
  text: string;
  source: "onboarding" | "chat" | "you";
};

export type Look = {
  id: string;
  outfit: string;
  hair: string;
  thumb: number;
  preview: number;
  header: number;
  wide?: boolean;
  wash: { top: string; mid: string; bottom: string };
};

export type Companion = {
  id: string;
  name: string;
  gender: CompanionGender;
  line: string;
  face: number;
  suggestions: string[];
  looks: Look[];
};

const miraKnit = require("../assets/companions/mira-smile.webp");
const miraBun = require("../assets/companions/mira-bun.webp");
const miraBeret = require("../assets/companions/mira-beret.webp");
const miraGlasses = require("../assets/companions/mira-glasses.webp");
const noor = require("../assets/companions/noor.webp");
const noorHeader = require("../assets/chat-header.webp");
const noorPuff = require("../assets/companions/noor-puff.webp");
const noorGlasses = require("../assets/companions/noor-glasses.webp");
const julian = require("../assets/companions/julian.webp");
const julianBun = require("../assets/companions/julian-bun.webp");
const julianCap = require("../assets/companions/julian-cap.webp");
const leilaLinen = require("../assets/companions/leila-linen.webp");
const leilaBun = require("../assets/companions/leila-bun.webp");
const leilaGlasses = require("../assets/companions/leila-glasses.webp");
const hanaBlack = require("../assets/companions/hana-turtleneck.webp");
const hanaLong = require("../assets/companions/hana-long.webp");
const hanaBeret = require("../assets/companions/hana-beret.webp");
const adrianCharcoal = require("../assets/companions/adrian-charcoal.webp");
const adrianSide = require("../assets/companions/adrian-side.webp");
const adrianGlasses = require("../assets/companions/adrian-glasses.webp");
const mateoOxford = require("../assets/companions/mateo-oxford.webp");
const mateoCurls = require("../assets/companions/mateo-curls.webp");
const mateoCap = require("../assets/companions/mateo-cap.webp");

export const companions: Companion[] = [
  {
    id: "mira",
    name: "Mira",
    gender: "female",
    line: "Stays close and remembers the small things.",
    face: require("../assets/companions/mira-hero.webp"),
    suggestions: ["Mira", "Mimi", "Mae"],
    looks: [
      { id: "knit", outfit: "Grey knit", hair: "Soft curls", thumb: miraKnit, preview: miraKnit, header: miraKnit, wash: { top: "#8FA6B6", mid: "#E7F4FC", bottom: "#A9C8E8" } },
      { id: "black", outfit: "Black top", hair: "Low bun", thumb: miraBun, preview: miraBun, header: miraBun, wash: { top: "#879EAE", mid: "#E5F2FC", bottom: "#A3C2E4" } },
      { id: "cream", outfit: "Cream blouse", hair: "Beret", thumb: miraBeret, preview: miraBeret, header: miraBeret, wash: { top: "#8A9FB0", mid: "#E8F4FC", bottom: "#A8C6E6" } },
      { id: "navy", outfit: "Navy sweater", hair: "Glasses", thumb: miraGlasses, preview: miraGlasses, header: miraGlasses, wash: { top: "#849AAB", mid: "#E4F1FB", bottom: "#9EBFDF" } },
    ],
  },
  {
    id: "noor",
    name: "Noor",
    gender: "female",
    line: "Bright, direct, easy to sit with.",
    face: noor,
    suggestions: ["Noor", "Nori", "Noora"],
    looks: [
      {
        id: "cream",
        outfit: "Cream shirt",
        hair: "Defined curls",
        thumb: noor,
        preview: noorHeader,
        header: noorHeader,
        wide: true,
        wash: { top: "#6E96C6", mid: "#E4F2FC", bottom: "#9EC4EE" },
      },
      { id: "puff", outfit: "Rust knit", hair: "Braided puff", thumb: noorPuff, preview: noorPuff, header: noorPuff, wash: { top: "#8FA3B6", mid: "#E7F2FA", bottom: "#B3CDE6" } },
      { id: "glasses", outfit: "Black blazer", hair: "Glasses", thumb: noorGlasses, preview: noorGlasses, header: noorGlasses, wash: { top: "#849AAB", mid: "#E4F1FB", bottom: "#9EBFDF" } },
    ],
  },
  {
    id: "julian",
    name: "Julian",
    gender: "male",
    line: "Steady, warm, doesn't fill the silence.",
    face: julian,
    suggestions: ["Julian", "Jules", "Jude"],
    looks: [
      {
        id: "blue",
        outfit: "Blue shirt",
        hair: "Short curls",
        thumb: julian,
        preview: julian,
        header: julian,
        wash: { top: "#8FA3B6", mid: "#E7F2FA", bottom: "#B3CDE6" },
      },
      { id: "henley", outfit: "Oatmeal henley", hair: "Low bun", thumb: julianBun, preview: julianBun, header: julianBun, wash: { top: "#8A9FB0", mid: "#E8F4FC", bottom: "#A8C6E6" } },
      { id: "cap", outfit: "Charcoal shirt", hair: "Cap", thumb: julianCap, preview: julianCap, header: julianCap, wash: { top: "#849AAB", mid: "#E4F1FB", bottom: "#9EBFDF" } },
    ],
  },
  {
    id: "leila",
    name: "Leila",
    gender: "female",
    line: "Warm, unhurried, easy to tell the truth to.",
    face: leilaLinen,
    suggestions: ["Leila", "Lei", "Lila"],
    looks: [
      { id: "linen", outfit: "Olive linen", hair: "Dark waves", thumb: leilaLinen, preview: leilaLinen, header: leilaLinen, wash: { top: "#8EA4B4", mid: "#E6F3FB", bottom: "#A7C6E4" } },
      { id: "knit", outfit: "Cream knit", hair: "Low bun", thumb: leilaBun, preview: leilaBun, header: leilaBun, wash: { top: "#8A9FB0", mid: "#E8F4FC", bottom: "#A8C6E6" } },
      { id: "glasses", outfit: "Black shirt", hair: "Glasses", thumb: leilaGlasses, preview: leilaGlasses, header: leilaGlasses, wash: { top: "#849AAB", mid: "#E4F1FB", bottom: "#9EBFDF" } },
    ],
  },
  {
    id: "hana",
    name: "Hana",
    gender: "female",
    line: "Quiet company. She listens before she answers.",
    face: hanaBlack,
    suggestions: ["Hana", "Han", "Hani"],
    looks: [
      { id: "turtleneck", outfit: "Black turtleneck", hair: "Sleek bob", thumb: hanaBlack, preview: hanaBlack, header: hanaBlack, wash: { top: "#849AAB", mid: "#E4F1FB", bottom: "#9EBFDF" } },
      { id: "ivory", outfit: "Ivory blouse", hair: "Long hair", thumb: hanaLong, preview: hanaLong, header: hanaLong, wash: { top: "#8FA6B6", mid: "#E7F4FC", bottom: "#A9C8E8" } },
      { id: "beret", outfit: "Grey cardigan", hair: "Beret", thumb: hanaBeret, preview: hanaBeret, header: hanaBeret, wash: { top: "#8EA4B4", mid: "#E6F3FB", bottom: "#A7C6E4" } },
    ],
  },
  {
    id: "adrian",
    name: "Adrian",
    gender: "male",
    line: "Even-tempered, and glad you showed up.",
    face: adrianCharcoal,
    suggestions: ["Adrian", "Ade", "Ari"],
    looks: [
      { id: "charcoal", outfit: "Charcoal sweater", hair: "Short sandy", thumb: adrianCharcoal, preview: adrianCharcoal, header: adrianCharcoal, wash: { top: "#879EAE", mid: "#E5F2FC", bottom: "#A3C2E4" } },
      { id: "olive", outfit: "Olive shirt", hair: "Side sweep", thumb: adrianSide, preview: adrianSide, header: adrianSide, wash: { top: "#8EA4B4", mid: "#E6F3FB", bottom: "#A7C6E4" } },
      { id: "glasses", outfit: "Camel coat", hair: "Glasses", thumb: adrianGlasses, preview: adrianGlasses, header: adrianGlasses, wash: { top: "#849AAB", mid: "#E4F1FB", bottom: "#9EBFDF" } },
    ],
  },
  {
    id: "mateo",
    name: "Mateo",
    gender: "male",
    line: "Light on his feet, serious when it matters.",
    face: mateoOxford,
    suggestions: ["Mateo", "Teo", "Matt"],
    looks: [
      { id: "oxford", outfit: "White shirt", hair: "Short black", thumb: mateoOxford, preview: mateoOxford, header: mateoOxford, wash: { top: "#8FA3B6", mid: "#E7F2FA", bottom: "#B3CDE6" } },
      { id: "sage", outfit: "Sage knit", hair: "Short curls", thumb: mateoCurls, preview: mateoCurls, header: mateoCurls, wash: { top: "#8EA4B4", mid: "#E6F3FB", bottom: "#A7C6E4" } },
      { id: "cap", outfit: "Denim shirt", hair: "Cap", thumb: mateoCap, preview: mateoCap, header: mateoCap, wash: { top: "#879EAE", mid: "#E5F2FC", bottom: "#A3C2E4" } },
    ],
  },
];

export const affectionateNames = ["Love", "My Love", "My Everything", "Dear", "Darling", "Sweetheart"];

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

export const tones: { id: Vibe; label: string; blurb: string }[] = [
  { id: "friendly", label: "Friendly", blurb: "Relaxed conversation." },
  { id: "flirty", label: "Flirty", blurb: "Playful banter." },
  { id: "romantic", label: "Romantic", blurb: "Affectionate conversation." },
];

export const personalities: { id: Personality; label: string; blurb: string }[] = [
  { id: "warm", label: "Warm & expressive", blurb: "Says how it feels, and means it." },
  { id: "outgoing", label: "Outgoing", blurb: "Reaches first and wants the whole story." },
  { id: "playful", label: "Playful", blurb: "Light, teasing, easy to smile at." },
  { id: "calm", label: "Calm", blurb: "Unhurried. Room to breathe." },
  { id: "witty", label: "Witty", blurb: "A sharp line, never a sharp edge." },
  { id: "thoughtful", label: "Thoughtful", blurb: "One careful question at a time." },
];

const sampleBodies: Record<Vibe, Record<Personality, string>> = {
  friendly: {
    warm: "I was hoping you'd show up. Tell me how you're actually doing.",
    outgoing: "I want the full recap. What did today throw at you?",
    playful: "You made it. What's the story?",
    calm: "How's your day going so far?",
    witty: "Give me the headline of your day. I'll keep the commentary kind.",
    thoughtful: "What part of today is still with you?",
  },
  flirty: {
    warm: "There you are. I like this part, when you finally tell me about your day.",
    outgoing: "Start with the best part of your day. I'll lean in.",
    playful: "You disappeared and came back. What happened out there?",
    calm: "Come closer and tell me how the day treated you.",
    witty: "Give me the headline of your day. I'll handle the dramatic commentary.",
    thoughtful: "Skip the polite version. What do you wish someone had asked you?",
  },
  romantic: {
    warm: "I kept a quiet place for you. Tell me one true thing from today.",
    outgoing: "Tell me one good thing from today, even if it's something tiny.",
    playful: "I missed you in this chat. Give me one sweet detail from today.",
    calm: "Stay a minute. How has the day been on your side?",
    witty: "I already like you. Now give me the plot of your day.",
    thoughtful: "Tell me the part you'd only share with someone who cares.",
  },
};

const openingBodies: Record<Vibe, Record<Personality, string>> = {
  friendly: {
    warm: "I'm really glad it's you. How are you landing today?",
    outgoing: "Pull up a chair. I want to hear what the day did.",
    playful: "Saved you the easy seat. Start wherever it's funniest.",
    calm: "No rush on my side. Tell me how the day has been, if you want.",
    witty: "I'll take the short version or the director's cut. Your call.",
    thoughtful: "We can start small. What has today asked of you?",
  },
  flirty: {
    warm: "I noticed you were gone. Make it up to me with one honest detail.",
    outgoing: "Don't warm up. Give me the part of today you'd retell.",
    playful: "You took your time. I kept the good line for when you got here.",
    calm: "Sit with me. I want the unhurried version of your day.",
    witty: "You showed up. That's already the interesting part. Now the headline.",
    thoughtful: "Forget the highlight reel. What actually stayed with you?",
  },
  romantic: {
    warm: "I've been holding this chat open for you. Come tell me about today.",
    outgoing: "I saved this for you. Come sit for a minute and tell me something good.",
    playful: "There you are. I like the way the day gets better from here.",
    calm: "We can keep this quiet. I just wanted to be the one you told.",
    witty: "I already chose you. The day can have the second line.",
    thoughtful: "I don't need the polished story. One true thing is enough.",
  },
};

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

export function companionsByGender(gender: CompanionGender) {
  return companions.filter((item) => item.gender === gender);
}

export function lookOf(companionId: string, lookId: string) {
  const companion = companionById(companionId);
  return companion.looks.find((item) => item.id === lookId) ?? companion.looks[0];
}

export function outfitOf(companionId: string, outfitId: string) {
  const look = lookOf(companionId, outfitId);
  return { id: look.id, name: look.outfit, image: look.preview };
}

export function spokenAddress(name: string) {
  const clean = name.trim();
  if (!clean) return "";
  const known = affectionateNames.find((item) => item.toLowerCase() === clean.toLowerCase());
  return known ? known.toLowerCase() : clean;
}

export function sampleLine(vibe: Vibe, personality: Personality, address: string) {
  return greet(sampleBodies[vibe][personality], address);
}

export function openingLine(vibe: Vibe, personality: Personality, address: string) {
  return greet(openingBodies[vibe][personality], address);
}

export function setupHref(step: SetupStep) {
  if (step === "companion") return "/companion";
  if (step === "look") return "/outfit";
  if (step === "name") return "/name";
  if (step === "style") return "/vibe";
  if (step === "done") return "/chat";
  return "/register";
}

export function furthestStep(current: SetupStep, next: SetupStep): SetupStep {
  const order: SetupStep[] = ["about", "companion", "look", "name", "style", "done"];
  return order.indexOf(current) >= order.indexOf(next) ? current : next;
}

function greet(body: string, address: string) {
  const who = spokenAddress(address);
  return who ? `Hey, ${who}. ${body}` : `Hey. ${body}`;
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
