import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  companionById,
  outfitOf,
  todayKey,
  uid,
  type DisplayMode,
  type Memory,
  type MemoryGroup,
  type Plan,
  type Provider,
  type Vibe,
  type VoiceId,
} from "./data";
import { craftReply } from "./reply";
import { limits } from "./theme";

export type ChatMessage = {
  id: string;
  from: "them" | "you";
  text: string;
  kept?: string;
  image?: { companionId: string; outfitId: string };
  voice?: { seconds: number; bars: number[] };
  createdAt: number;
};

type Data = {
  signedIn: boolean;
  onboarded: boolean;
  userName: string;
  email: string;
  provider: Provider;
  companionId: string;
  companionName: string;
  outfitId: string;
  vibe: Vibe;
  interests: string[];
  memories: Memory[];
  messages: ChatMessage[];
  plus: boolean;
  plusPlan: Plan | null;
  messagesToday: number;
  imagesToday: number;
  callSecondsToday: number;
  freeCallUsed: boolean;
  dayKey: string;
  notifications: boolean;
  display: DisplayMode;
  voiceId: VoiceId;
};

type Store = Data & {
  hydrated: boolean;
  signIn: (input: { userName?: string; email?: string; provider: Provider }) => void;
  signOut: () => void;
  setInterests: (labels: string[]) => void;
  chooseCompanion: (id: string) => void;
  chooseOutfit: (id: string) => void;
  setVibe: (vibe: Vibe) => void;
  setCompanionName: (name: string) => void;
  setUserName: (name: string) => void;
  finishOnboarding: () => void;
  sendMessage: (text: string) => { ok: boolean };
  sendVoice: (seconds: number) => { ok: boolean };
  sendPicture: () => { ok: boolean; reason?: "limit" };
  addExchange: (text: string) => string;
  addMemory: (group: MemoryGroup, text: string) => void;
  updateMemory: (id: string, text: string) => void;
  deleteMemory: (id: string) => void;
  purchase: (plan: Plan) => void;
  restore: () => boolean;
  recordCall: (seconds: number) => void;
  setNotifications: (on: boolean) => void;
  setDisplay: (display: DisplayMode) => void;
  setVoice: (id: VoiceId) => void;
  clearChat: () => void;
  clearMemories: () => void;
  ensureDay: () => void;
};

const initial: Data = {
  signedIn: false,
  onboarded: false,
  userName: "",
  email: "",
  provider: "",
  companionId: "mira",
  companionName: "Mira",
  outfitId: "knit",
  vibe: "friendly",
  interests: [],
  memories: [],
  messages: [],
  plus: false,
  plusPlan: null,
  messagesToday: 0,
  imagesToday: 0,
  callSecondsToday: 0,
  freeCallUsed: false,
  dayKey: todayKey(),
  notifications: true,
  display: "full",
  voiceId: "clear",
};

function opener(): ChatMessage {
  return { id: uid(), from: "them", text: "How was your day?", createdAt: Date.now() };
}

function rolled(data: Data): Data {
  const key = todayKey();
  if (data.dayKey === key) return data;
  const greet: ChatMessage | null =
    data.notifications && data.messages.length > 0
      ? { id: uid(), from: "them", text: "New day. I'm here when you are.", createdAt: Date.now() }
      : null;
  return {
    ...data,
    dayKey: key,
    messagesToday: 0,
    imagesToday: 0,
    callSecondsToday: 0,
    messages: greet ? [...data.messages, greet] : data.messages,
  };
}

export const useApp = create<Store>()(
  persist(
    (set, get) => ({
      ...initial,
      hydrated: false,

      signIn: ({ userName, email, provider }) => {
        const name = userName?.trim().slice(0, 24) ?? "";
        set({
          signedIn: true,
          provider,
          email: email?.trim() ?? "",
          userName: name || get().userName,
        });
      },

      signOut: () => set({ signedIn: false }),

      setInterests: (labels) => {
        const memories = get().memories.filter((item) => item.source !== "onboarding");
        const seeded: Memory[] = labels.map((text) => ({
          id: uid(),
          group: "interests",
          text,
          source: "onboarding",
        }));
        set({ interests: labels, memories: [...seeded, ...memories] });
      },

      chooseCompanion: (id) => {
        const companion = companionById(id);
        set({
          companionId: companion.id,
          companionName: companion.name,
          outfitId: companion.outfits[0].id,
        });
      },

      chooseOutfit: (id) => set({ outfitId: id }),
      setVibe: (vibe) => set({ vibe }),

      setCompanionName: (name) => {
        const clean = name.trim().slice(0, 24);
        set({ companionName: clean || companionById(get().companionId).name });
      },

      setUserName: (name) => set({ userName: name.trim().slice(0, 24) }),

      finishOnboarding: () => {
        const messages = get().messages.length ? get().messages : [opener()];
        set({ onboarded: true, messages });
      },

      sendMessage: (text) => {
        const trimmed = text.trim();
        if (!trimmed) return { ok: false };
        const current = rolled(get());
        const reply = respond(current, trimmed, true);
        set(reply.patch);
        return { ok: true };
      },

      sendVoice: (seconds) => {
        const length = Math.min(60, Math.max(1, Math.round(seconds)));
        const current = rolled(get());
        if (!current.plus && current.messagesToday >= limits.freeMessages) {
          set(current);
          return { ok: false };
        }
        const heard =
          current.vibe === "romantic"
            ? "I heard you. I'm right here."
            : current.vibe === "flirty"
              ? "That voice. I'm keeping it."
              : "I heard you. Say more if you want.";
        const you: ChatMessage = {
          id: uid(),
          from: "you",
          text: "",
          voice: { seconds: length, bars: voiceBars(length * 97 + current.messages.length) },
          createdAt: Date.now(),
        };
        const them: ChatMessage = { id: uid(), from: "them", text: heard, createdAt: Date.now() };
        set({
          ...dayPatch(current),
          messages: [...current.messages, you, them],
          messagesToday: current.messagesToday + 1,
        });
        return { ok: true };
      },

      sendPicture: () => {
        const current = rolled(get());
        const limit = current.plus ? limits.plusImages : limits.freeImages;
        if (current.imagesToday >= limit) {
          const note = current.plus
            ? "That's the five for today. They start over tomorrow."
            : "That's today's picture. Plus is five a day, and unused ones don't roll over.";
          set({
            ...dayPatch(current),
            messages: [...current.messages, { id: uid(), from: "them", text: note, createdAt: Date.now() }],
          });
          return { ok: false, reason: "limit" };
        }
        const outfit = outfitOf(current.companionId, current.outfitId);
        set({
          ...dayPatch(current),
          imagesToday: current.imagesToday + 1,
          messages: [
            ...current.messages,
            {
              id: uid(),
              from: "them",
              text: `${outfit.name}, today.`,
              image: { companionId: current.companionId, outfitId: current.outfitId },
              createdAt: Date.now(),
            },
          ],
        });
        return { ok: true };
      },

      addExchange: (text) => {
        const trimmed = text.trim();
        if (!trimmed) return "";
        const current = rolled(get());
        const reply = respond(current, trimmed, false);
        set(reply.patch);
        return reply.theirText;
      },

      addMemory: (group, text) => {
        const clean = text.trim();
        if (!clean) return;
        set({
          memories: [...get().memories, { id: uid(), group, text: clean.slice(0, 120), source: "you" }],
        });
      },

      updateMemory: (id, text) => {
        const clean = text.trim().slice(0, 120);
        if (!clean) return;
        set({
          memories: get().memories.map((item) => (item.id === id ? { ...item, text: clean } : item)),
        });
      },

      deleteMemory: (id) => set({ memories: get().memories.filter((item) => item.id !== id) }),

      purchase: (plan) => set({ plus: true, plusPlan: plan }),

      restore: () => {
        const saved = get().plusPlan;
        if (!saved) return false;
        set({ plus: true });
        return true;
      },

      recordCall: (seconds) => {
        if (seconds <= 0) return;
        const current = rolled(get());
        set({
          ...dayPatch(current),
          callSecondsToday: current.callSecondsToday + seconds,
          freeCallUsed: current.plus ? current.freeCallUsed : true,
        });
      },

      setNotifications: (on) => set({ notifications: on }),
      setDisplay: (display) => set({ display }),
      setVoice: (id) => set({ voiceId: id }),

      clearChat: () => set({ messages: [opener()] }),

      clearMemories: () => set({ memories: [], interests: [] }),

      ensureDay: () => {
        const current = get();
        const next = rolled(current);
        if (next === current) return;
        set({
          dayKey: next.dayKey,
          messagesToday: next.messagesToday,
          imagesToday: next.imagesToday,
          callSecondsToday: next.callSecondsToday,
          messages: next.messages,
        });
      },
    }),
    {
      name: "sidewink",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        signedIn: state.signedIn,
        onboarded: state.onboarded,
        userName: state.userName,
        email: state.email,
        provider: state.provider,
        companionId: state.companionId,
        companionName: state.companionName,
        outfitId: state.outfitId,
        vibe: state.vibe,
        interests: state.interests,
        memories: state.memories,
        messages: state.messages,
        plus: state.plus,
        plusPlan: state.plusPlan,
        messagesToday: state.messagesToday,
        imagesToday: state.imagesToday,
        callSecondsToday: state.callSecondsToday,
        freeCallUsed: state.freeCallUsed,
        dayKey: state.dayKey,
        notifications: state.notifications,
        display: state.display,
        voiceId: state.voiceId,
      }),
      onRehydrateStorage: () => () => {
        useApp.setState({ hydrated: true });
      },
    },
  ),
);

if (useApp.persist.hasHydrated()) {
  useApp.setState({ hydrated: true });
}

function voiceBars(seed: number) {
  let n = Math.abs(seed) % 2147483646 || 1;
  return Array.from({ length: 32 }, () => {
    n = (n * 48271) % 2147483647;
    return 0.3 + (n % 70) / 100;
  });
}

function dayPatch(data: Data) {
  return {
    dayKey: data.dayKey,
    messagesToday: data.messagesToday,
    imagesToday: data.imagesToday,
    callSecondsToday: data.callSecondsToday,
    messages: data.messages,
  };
}

function respond(current: Data, text: string, countMessage: boolean) {
  const capped = !current.plus && current.messagesToday >= limits.freeMessages;
  const result = craftReply(text, {
    name: current.companionName,
    userName: current.userName,
    vibe: current.vibe,
    memories: current.memories,
    interests: current.interests,
    capped,
    turn: current.messages.filter((item) => item.from === "you").length,
  });

  const memories = result.kept
    ? [...current.memories, { id: uid(), group: result.kept.group, text: result.kept.text, source: "chat" as const }]
    : current.memories;

  const you: ChatMessage = { id: uid(), from: "you", text, createdAt: Date.now() };
  const them: ChatMessage = {
    id: uid(),
    from: "them",
    text: result.text,
    kept: result.kept?.text,
    createdAt: Date.now(),
  };
  let messages = [...current.messages, you, them];
  let imagesToday = current.imagesToday;

  if (result.wantImage) {
    const limit = current.plus ? limits.plusImages : limits.freeImages;
    if (imagesToday >= limit) {
      messages = [
        ...messages,
        {
          id: uid(),
          from: "them",
          text: current.plus
            ? "That's the five for today. They start over tomorrow."
            : "That's today's picture. Plus is five a day.",
          createdAt: Date.now(),
        },
      ];
    } else {
      imagesToday += 1;
      const outfit = outfitOf(current.companionId, current.outfitId);
      messages = [
        ...messages,
        {
          id: uid(),
          from: "them",
          text: `${outfit.name}, today.`,
          image: { companionId: current.companionId, outfitId: current.outfitId },
          createdAt: Date.now(),
        },
      ];
    }
  }

  const patch: Partial<Data> = {
    ...dayPatch({ ...current, messages }),
    messages,
    memories,
    imagesToday,
    messagesToday: current.messagesToday + (countMessage ? 1 : 0),
    userName: result.rename ?? current.userName,
  };

  return { patch, theirText: result.text };
}
