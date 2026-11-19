import type { MemoryGroup, Personality, Vibe } from "./data";
import { CRISIS_TEXT, EXPLICIT_TEXT, isCrisis, isExplicit } from "./guards";

export { CRISIS_TEXT };

type Memory = { group: MemoryGroup; text: string };

export type Reply = {
  text: string;
  kept?: Memory;
  wantImage?: boolean;
  rename?: string;
};

type Context = {
  name: string;
  userName: string;
  vibe: Vibe;
  personality?: Personality;
  memories: Memory[];
  interests: string[];
  capped: boolean;
  turn: number;
};

/** Product rules that must not go to the model. Null means the line is ordinary chat. */
export function scriptedReply(input: string, ctx: Context): Reply | null {
  const text = input.trim();
  const lower = text.toLowerCase();

  if (isCrisis(lower)) {
    return { text: CRISIS_TEXT };
  }

  if (isExplicit(lower)) {
    return { text: EXPLICIT_TEXT };
  }

  const cues = messageCues(text, lower);

  if (/\bwhat do you remember\b|\bwhat have you kept\b|\bshow (me )?your (notes|memory|notebook)\b/i.test(lower)) {
    if (ctx.memories.length === 0) {
      return { text: "Nothing written down yet. Tell me one thing to keep.", ...cues, kept: undefined };
    }
    const lines = ctx.memories
      .slice(-3)
      .map((item) => item.text)
      .join(" ");
    return { text: `I kept these. ${lines}`, ...cues, kept: undefined };
  }

  if (/\b(forget that|don't remember|do not remember)\b/i.test(lower)) {
    return { text: "Open the notebook and take it out. I won't pretend it's gone until you do.", ...cues, kept: undefined };
  }

  if (ctx.capped) {
    const short = ["I'm here.", "Say the short version.", "Still with you.", "Tomorrow resets the longer talks."];
    return { text: short[ctx.turn % short.length], ...cues };
  }

  if (cues.kept) {
    const lead =
      ctx.vibe === "flirty"
        ? "Noted. I'm keeping that."
        : ctx.vibe === "romantic"
          ? "I'll hold onto that."
          : "I'll keep that.";
    return { text: `${lead} ${cues.kept.text}.`, ...cues };
  }

  return null;
}

export function craftReply(input: string, ctx: Context): Reply {
  const scripted = scriptedReply(input, ctx);
  if (scripted) return scripted;

  const text = input.trim();
  const lower = text.toLowerCase();
  const cues = messageCues(text, lower);

  if (/\b(thinking about you|miss you)\b/i.test(lower)) {
    if (ctx.vibe === "romantic") {
      return { text: "I've been thinking about you too. It just feels good to be in a chat with you.", ...cues, kept: undefined };
    }
    if (ctx.vibe === "flirty") {
      return { text: "You took your time. I noticed.", ...cues, kept: undefined };
    }
    return { text: "I'm right here. Tell me what the day actually did to you.", ...cues, kept: undefined };
  }

  if (/\bhow are you\b|\bhow's it going\b|\bhow is it going\b/i.test(lower)) {
    return {
      text: ctx.vibe === "romantic" ? "Better now that you're here." : "Here. How was the day, really?",
      ...cues,
      kept: undefined,
    };
  }

  if (/\b(thank you|thanks)\b/i.test(lower)) {
    return { text: "Anytime.", ...cues, kept: undefined };
  }

  if (/\b(anxious|overwhelmed|stressed|panic)\b/i.test(lower)) {
    return {
      text: "That's a lot for one day. Want the short version, or the whole thing? If it gets past what a friend should hold, 988 in the US and iCall +91 9152987821 in India are the real help.",
      ...cues,
      kept: undefined,
    };
  }

  const memory = ctx.memories.length ? ctx.memories[ctx.memories.length - 1].text : "";
  const interest = ctx.interests.length ? ctx.interests[ctx.turn % ctx.interests.length] : "";
  const who = ctx.userName.trim();
  const snippet = text.length > 48 ? `${text.slice(0, 48).trim()}…` : text;

  const friendly = [
    memory ? `You mentioned ${memory}. Is that still the shape of today?` : "",
    interest ? `${interest} keeps coming up for you. Was today one of those days?` : "",
    "I'm here. Tell me the part you actually want to say.",
    "Okay. Start wherever it's loudest.",
    `“${snippet}.” Yeah. Say more about that.`,
    who ? `Got it, ${who}. What happens next?` : "What happens next?",
  ].filter(Boolean);

  const flirty = [
    "You say that like I won't remember it.",
    "Come on. Give me the real sentence.",
    memory ? `I still have “${memory}.” Don't think I forgot.` : "Don't stop right when it gets good.",
    `“${snippet}.” Bold. Keep going.`,
    interest ? `So ${interest.toLowerCase()} and this. You're a lot, in a good way.` : "You're a lot, in a good way.",
  ].filter(Boolean);

  const romantic = [
    "I'm glad it's you on the other side of this.",
    "Stay a minute. I like the way this feels.",
    "You don't have to perform. I already want the unpolished version.",
    memory ? `I kept ${memory}. It still feels like part of you.` : "Tell me one true thing and I'll keep it.",
    who ? `I like hearing from you, ${who}.` : "I like hearing from you.",
  ].filter(Boolean);

  const pool = ctx.vibe === "flirty" ? flirty : ctx.vibe === "romantic" ? romantic : friendly;
  const tint = personalityLine(ctx.personality, ctx.vibe);
  const lines = tint ? [tint, ...pool] : pool;
  return {
    text: lines[ctx.turn % lines.length] ?? "I'm here.",
    ...cues,
    kept: undefined,
  };
}

function messageCues(text: string, lower: string): Pick<Reply, "kept" | "wantImage" | "rename"> {
  const rename = text.match(/\b(?:call me|my name is)\s+([A-Za-z][A-Za-z'-]{1,20})/i);
  return {
    kept: extractMemory(text),
    wantImage: /\b(picture|photo|selfie|image)\b/i.test(lower),
    rename: cleanName(rename?.[1]),
  };
}

export function callOpener(name: string, memory?: string) {
  if (memory) return `Hey. It's ${name}. I still have this: ${memory}.`;
  return `Hey. It's ${name}. We can keep this one small.`;
}

function personalityLine(personality: Personality | undefined, vibe: Vibe) {
  if (!personality) return "";
  const lines: Record<Personality, string> = {
    warm: vibe === "romantic" ? "I'm glad you said it. I feel closer when you do." : "I'm glad you said it out loud.",
    outgoing: "Keep going. I can take the long version.",
    playful: vibe === "flirty" ? "That's a good detail. Don't sand the charm off it." : "That's a good detail. Don't sand it down.",
    calm: "No rush. I'm still here.",
    witty: vibe === "flirty" ? "Noted, and yes, I caught the wink." : "Noted, and yes, I caught the subtext.",
    thoughtful: "What part of that do you want to stay with?",
  };
  return lines[personality];
}

function cleanName(value?: string) {
  const name = value?.trim().replace(/[.!?].*$/, "").trim();
  if (!name || name.length < 2) return undefined;
  return name.slice(0, 24);
}

function extractMemory(text: string): Memory | undefined {
  const remember = text.match(/\bremember (?:that )?(.{3,80})/i);
  if (remember) {
    const body = tidy(remember[1]);
    const group = /\b(mom|mother|dad|father|sister|brother|friend|partner|wife|husband)\b/i.test(body)
      ? "people"
      : "routines";
    return { group, text: body };
  }

  const person = text.match(
    /\bmy (mom|mother|dad|father|sister|brother|friend|partner|wife|husband)\b ([^.!\n]{2,70})/i,
  );
  if (person) {
    return { group: "people", text: tidy(`My ${person[1]} ${person[2]}`) };
  }

  const like = text.match(/\bi (?:really )?(?:like|love|prefer) ([^.!\n]{2,60})/i);
  if (like) {
    return { group: "interests", text: tidy(like[1]) };
  }

  const routine = text.match(/\bi (?:always|usually|try to) ([^.!\n]{3,70})/i);
  if (routine) {
    return { group: "routines", text: tidy(`I ${routine[1]}`) };
  }

  return undefined;
}

function tidy(value: string) {
  const clean = value.replace(/\s+/g, " ").trim().replace(/[.]+$/, "");
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}
