import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  companionById,
  furthestStep,
  openingLine,
  outfitOf,
  spokenAddress,
  todayKey,
  uid,
  type DisplayMode,
  type Memory,
  type MemoryGroup,
  type Personality,
  type Plan,
  type Provider,
  type SetupStep,
  type UserGender,
  type Vibe,
  type VoiceId,
} from "./data";
import { askModel } from "./ask-model";
import { buildChatRequest, cleanModelText, rememberPair, type TrainingPair } from "./model";
import { craftReply, scriptedReply } from "./reply";
import { getActiveUserId, setActiveUserId } from "./session";
import type { LockMethod } from "./lock";
import { limits } from "./theme";

export type ChatMessage = {
  id: string;
  from: "them" | "you";
  text: string;
  kept?: string;
  image?: { companionId: string; outfitId: string };
  voice?: { seconds: number; bars: number[] };
  createdAt: number;
  /** When set, the companion message stays hidden until this time and a typing bubble shows. */
  readyAt?: number;
};

type Data = {
  signedIn: boolean;
  onboarded: boolean;
  setupStep: SetupStep;
  userName: string;
  userAge: number | null;
  userGender: UserGender | "";
  email: string;
  provider: Provider;
  userId: string;
  companionId: string;
  companionName: string;
  nameSet: boolean;
  outfitId: string;
  vibe: Vibe;
  personality: Personality;
  callName: string;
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
  lockMethod: LockMethod;
  pinHash: string;
  pinSalt: string;
  trainConsent: boolean;
  trainingPairs: TrainingPair[];
  tokensIn: number;
  tokensOut: number;
};

type Store = Data & {
  hydrated: boolean;
  authReady: boolean;
  unlocked: boolean;
  saveAbout: (input: { userName: string; age: number; gender: UserGender }) => void;
  draftAbout: (input: { userName: string; age: number | null; gender: UserGender | "" }) => void;
  saveNaming: (input: { companionName: string; callName: string }) => void;
  setPersonality: (personality: Personality) => void;
  setCallName: (name: string) => void;
  markStep: (step: SetupStep) => void;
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
  resetSetup: () => void;
  ensureDay: () => void;
  enableLock: (method: Exclude<LockMethod, "">, secret?: { hash: string; salt: string }) => void;
  disableLock: () => void;
  unlock: () => void;
  lockNow: () => void;
  replyPending: boolean;
  replyEpoch: number;
  setTrainConsent: (on: boolean) => void;
  clearTrainingPairs: () => void;
};

const initial: Data = {
  signedIn: false,
  onboarded: false,
  setupStep: "about",
  userName: "",
  userAge: null,
  userGender: "",
  email: "",
  provider: "",
  userId: "",
  companionId: "mira",
  companionName: "Mira",
  nameSet: false,
  outfitId: "knit",
  vibe: "friendly",
  personality: "warm",
  callName: "",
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
  lockMethod: "",
  pinHash: "",
  pinSalt: "",
  trainConsent: false,
  trainingPairs: [],
  tokensIn: 0,
  tokensOut: 0,
};

function opener(data: Data): ChatMessage {
  const address = data.callName || data.userName;
  return {
    id: uid(),
    from: "them",
    text: openingLine(data.vibe, data.personality, address),
    createdAt: Date.now(),
  };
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
      authReady: false,
      unlocked: true,
      replyPending: false,
      replyEpoch: 0,

      draftAbout: ({ userName, age, gender }) => {
        set({
          userName: userName.trim().slice(0, 24),
          userAge: age,
          userGender: gender,
        });
      },

      saveAbout: ({ userName, age, gender }) => {
        const name = userName.trim().slice(0, 24);
        const current = get();
        set({
          signedIn: true,
          provider: current.provider || "register",
          userName: name,
          userAge: age,
          userGender: gender,
          callName: current.callName || firstName(name),
          setupStep: furthestStep(current.setupStep, "companion"),
        });
      },

      saveNaming: ({ companionName, callName }) => {
        const current = get();
        const clean = companionName.trim().slice(0, 24) || companionById(current.companionId).name;
        set({
          companionName: clean,
          nameSet: true,
          callName: spokenAddress(callName) || firstName(current.userName),
          setupStep: furthestStep(current.setupStep, "style"),
        });
      },

      setPersonality: (personality) => set({ personality }),

      setCallName: (name) => set({ callName: spokenAddress(name).slice(0, 24) }),

      markStep: (step) => set({ setupStep: furthestStep(get().setupStep, step) }),

      signOut: () => {
        setActiveUserId(null);
        set({
          ...initial,
          dayKey: todayKey(),
          hydrated: true,
          authReady: true,
          unlocked: true,
          replyPending: false,
          replyEpoch: get().replyEpoch + 1,
        });
      },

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
        const current = get();
        if (companion.id === current.companionId) return;
        set({
          companionId: companion.id,
          companionName: current.nameSet ? current.companionName : companion.name,
          outfitId: companion.looks[0].id,
        });
      },

      chooseOutfit: (id) => set({ outfitId: id }),
      setVibe: (vibe) => set({ vibe }),

      setCompanionName: (name) => {
        const current = get();
        const clean = name.trim().slice(0, 24);
        const fallback = companionById(current.companionId).name;
        set({
          companionName: clean || fallback,
          nameSet: current.nameSet || Boolean(clean && clean.toLowerCase() !== fallback.toLowerCase()),
        });
      },

      setUserName: (name) => set({ userName: name.trim().slice(0, 24) }),

      finishOnboarding: () => {
        const current = get();
        set({
          onboarded: true,
          setupStep: "done",
          messages: current.messages.length ? current.messages : [opener(current)],
        });
      },

      sendMessage: (text) => {
        const trimmed = text.trim();
        if (!trimmed || get().replyPending) return { ok: false };
        const current = rolled(get());
        const ctx = replyContext(current);
        const scripted = scriptedReply(trimmed, ctx);
        if (scripted) {
          const reply = respond(current, trimmed, true, scripted);
          set({ ...reply.patch, messages: holdCompanion(current, reply.patch.messages ?? []) });
          return { ok: true };
        }
        const you: ChatMessage = { id: uid(), from: "you", text: trimmed, createdAt: Date.now() };
        const epoch = get().replyEpoch;
        set({
          ...dayPatch(current),
          messages: [...current.messages, you],
          messagesToday: current.messagesToday + 1,
          replyPending: true,
        });
        void completeOpen(epoch, { ...current, messages: [...current.messages, you] }, trimmed);
        return { ok: true };
      },

      sendVoice: (seconds) => {
        const length = Math.min(60, Math.max(1, Math.round(seconds)));
        const current = rolled(get());
        if (!current.plus && current.messagesToday >= limits.freeMessages) {
          set(current);
          return { ok: false };
        }
        const heard = voiceReply(current);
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
          messages: holdCompanion(current, [...current.messages, you, them]),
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
            messages: holdCompanion(current, [
              ...current.messages,
              { id: uid(), from: "them", text: note, createdAt: Date.now() },
            ]),
          });
          return { ok: false, reason: "limit" };
        }
        const outfit = outfitOf(current.companionId, current.outfitId);
        set({
          ...dayPatch(current),
          imagesToday: current.imagesToday + 1,
          messages: holdCompanion(current, [
            ...current.messages,
            {
              id: uid(),
              from: "them",
              text: `${outfit.name}, today.`,
              image: { companionId: current.companionId, outfitId: current.outfitId },
              createdAt: Date.now(),
            },
          ]),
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

      clearChat: () => set({ messages: [opener(get())], replyPending: false, replyEpoch: get().replyEpoch + 1 }),

      setTrainConsent: (on) => set(on ? { trainConsent: true } : { trainConsent: false, trainingPairs: [] }),

      clearTrainingPairs: () => set({ trainingPairs: [] }),

      clearMemories: () => set({ memories: [], interests: [] }),

      resetSetup: () =>
        set({ ...initial, dayKey: todayKey(), unlocked: true, replyPending: false, replyEpoch: get().replyEpoch + 1 }),

      enableLock: (method, secret) =>
        set({
          lockMethod: method,
          pinHash: method === "pin" ? secret?.hash ?? "" : "",
          pinSalt: method === "pin" ? secret?.salt ?? "" : "",
          unlocked: true,
        }),

      disableLock: () => set({ lockMethod: "", pinHash: "", pinSalt: "", unlocked: true }),

      unlock: () => set({ unlocked: true }),

      lockNow: () => {
        if (get().lockMethod) set({ unlocked: false });
      },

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
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          const key = scopedKey(name);
          if (!key) return null;
          return AsyncStorage.getItem(key);
        },
        setItem: (name, value) => {
          const key = scopedKey(name);
          if (!key) return undefined;
          return AsyncStorage.setItem(key, value);
        },
        removeItem: (name) => {
          const key = scopedKey(name);
          if (!key) return undefined;
          return AsyncStorage.removeItem(key);
        },
      })),
      skipHydration: true,
      partialize: (state) => ({
        signedIn: state.signedIn,
        onboarded: state.onboarded,
        setupStep: state.setupStep,
        userName: state.userName,
        userAge: state.userAge,
        userGender: state.userGender,
        email: state.email,
        provider: state.provider,
        userId: state.userId,
        companionId: state.companionId,
        companionName: state.companionName,
        nameSet: state.nameSet,
        outfitId: state.outfitId,
        vibe: state.vibe,
        personality: state.personality,
        callName: state.callName,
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
        lockMethod: state.lockMethod,
        pinHash: state.pinHash,
        pinSalt: state.pinSalt,
        trainConsent: state.trainConsent,
        trainingPairs: state.trainingPairs,
        tokensIn: state.tokensIn,
        tokensOut: state.tokensOut,
      }),
      onRehydrateStorage: () => (state) => {
        useApp.setState({ hydrated: true, unlocked: !state?.lockMethod, signedIn: true, authReady: true });
      },
    },
  ),
);

function scopedKey(name: string) {
  if (typeof window === "undefined") return null;
  const id = getActiveUserId();
  return id ? `${name}:${id}` : null;
}

function firstName(value: string) {
  return value.trim().split(/\s+/)[0] ?? "";
}

export function typingMs(text: string) {
  const size = Math.max(1, text.trim().length);
  return Math.round(Math.min(4800, Math.max(1000, 650 + size * 25)));
}

function holdCompanion(current: Data, messages: ChatMessage[]) {
  const known = new Set(current.messages.map((item) => item.id));
  const start = current.messages.reduce((latest, item) => {
    if (item.readyAt && item.readyAt > latest) return item.readyAt;
    return latest;
  }, Date.now());
  let cursor = start;
  let batch: ChatMessage[] = [];
  const held: ChatMessage[] = [];

  function flush() {
    if (!batch.length) return;
    cursor += typingMs(batch.map((item) => item.text).join(" "));
    const readyAt = cursor;
    held.push(...batch.map((item) => ({ ...item, readyAt })));
    batch = [];
  }

  for (const item of messages) {
    if (known.has(item.id) || item.from === "you" || item.readyAt) {
      flush();
      held.push(item);
      continue;
    }
    batch.push(item);
  }
  flush();
  return held;
}

function voiceReply(current: Data) {
  const who = spokenAddress(current.callName || current.userName);
  if (current.vibe === "romantic") return who ? `I heard you, ${who}. I'm right here.` : "I heard you. I'm right here.";
  if (current.vibe === "flirty") {
    return current.personality === "witty" ? "That voice. I'm keeping the good part." : "That voice. I'm keeping it.";
  }
  if (current.personality === "calm") return "I heard you. No need to rush the rest.";
  if (current.personality === "outgoing") return "I heard you. Tell me the longer version.";
  return "I heard you. Say more if you want.";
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

function replyContext(current: Data) {
  return {
    name: current.companionName,
    userName: current.callName || current.userName,
    vibe: current.vibe,
    personality: current.personality,
    memories: current.memories,
    interests: current.interests,
    capped: !current.plus && current.messagesToday >= limits.freeMessages,
    turn: current.messages.filter((item) => item.from === "you").length,
  };
}

async function completeOpen(epoch: number, base: Data, text: string) {
  const request = buildChatRequest({
    name: base.companionName,
    userName: base.callName || base.userName,
    vibe: base.vibe,
    personality: base.personality,
    interests: base.interests,
    memories: base.memories,
    history: base.messages.slice(0, -1).map((item) => ({ from: item.from, text: item.text })),
    message: text,
  });
  let model: { text: string; inputTokens: number; outputTokens: number } | null = null;
  try {
    model = await askModel(request);
  } catch {
    model = null;
  }
  const state = useApp.getState();
  if (state.replyEpoch !== epoch || state.userId !== base.userId) return;
  const fallback = craftReply(text, { ...replyContext(base), capped: false });
  const spoken = cleanModelText(model?.text ?? "") || fallback.text;
  const reply = continueReply(state, { ...fallback, text: spoken });
  const pair: TrainingPair = {
    id: uid(),
    companionId: base.companionId,
    vibe: base.vibe,
    personality: base.personality,
    user: text,
    reply: spoken,
    createdAt: Date.now(),
  };
  useApp.setState({
    ...reply.patch,
    messages: holdCompanion(state, reply.patch.messages ?? []),
    replyPending: false,
    tokensIn: state.tokensIn + (model?.inputTokens ?? 0),
    tokensOut: state.tokensOut + (model?.outputTokens ?? 0),
    trainingPairs: state.trainConsent ? rememberPair(state.trainingPairs ?? [], pair) : state.trainingPairs,
  });
}

function respond(current: Data, text: string, countMessage: boolean, result = craftReply(text, replyContext(current))) {
  const you: ChatMessage = { id: uid(), from: "you", text, createdAt: Date.now() };
  const next: Data = {
    ...current,
    messages: [...current.messages, you],
    messagesToday: current.messagesToday + (countMessage ? 1 : 0),
  };
  return continueReply(next, result);
}

function continueReply(current: Data, result: { text: string; kept?: { group: MemoryGroup; text: string }; wantImage?: boolean; rename?: string }) {
  const memories = result.kept
    ? [...current.memories, { id: uid(), group: result.kept.group, text: result.kept.text, source: "chat" as const }]
    : current.memories;

  const them: ChatMessage = {
    id: uid(),
    from: "them",
    text: result.text,
    kept: result.kept?.text,
    createdAt: Date.now(),
  };
  let messages = [...current.messages, them];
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
    messagesToday: current.messagesToday,
    userName: result.rename ?? current.userName,
  };

  return { patch, theirText: result.text };
}
