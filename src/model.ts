import { isExplicit, isLocalOnly } from "./guards";

/** Cheapest official OpenAI model that still holds a companion voice. $0.05 / $0.40 per 1M tokens. */
export const MODEL_ID = "gpt-5-nano";

/** Output is the expensive half. A companion line fits in this. */
export const MAX_OUTPUT_TOKENS = 80;

export const RECENT_TURN_LIMIT = 6;
export const MEMORY_LIMIT = 3;

export const NANO_INPUT_USD_PER_TOKEN = 0.05 / 1_000_000;
export const NANO_OUTPUT_USD_PER_TOKEN = 0.4 / 1_000_000;

/** A 24GB GPU kept on all month, about $0.80 an hour. An idle card costs more than nano. */
export const GPU_MONTH_USD = 0.8 * 24 * 30;

/** Enough real lines to fine-tune a voice, not a handful of chats. */
export const FINETUNE_PAIRS = 3000;

const STOP = new Set([
  "the", "and", "for", "with", "this", "that", "just", "have", "has", "had", "but", "not", "what", "when",
  "where", "who", "why", "how", "can", "could", "would", "should", "about", "from", "they", "them", "their",
  "you", "your", "are", "was", "were", "it's", "its", "i'm", "im", "she", "her", "his", "him", "our", "out",
]);

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type ChatRequest = {
  cacheKey: string;
  persona: string;
  notes: string;
  turns: ChatTurn[];
  message: string;
};

export type TrainingPair = {
  id: string;
  companionId: string;
  vibe: string;
  personality: string;
  user: string;
  reply: string;
  createdAt: number;
};

type MemoryNote = { text: string };

type HistoryLine = { from: "you" | "them"; text: string };

type PromptInput = {
  name: string;
  userName: string;
  vibe: string;
  personality: string;
  interests: string[];
  memories: MemoryNote[];
  history: HistoryLine[];
  message: string;
};

export function apiSpend(tokensIn: number, tokensOut: number) {
  return tokensIn * NANO_INPUT_USD_PER_TOKEN + tokensOut * NANO_OUTPUT_USD_PER_TOKEN;
}

export function decideFinetune(input: { tokensIn: number; tokensOut: number; pairs: number }) {
  const spend = apiSpend(input.tokensIn, input.tokensOut);
  const money = `$${spend.toFixed(2)}`;
  const saved = input.pairs === 1 ? "1 saved line" : `${input.pairs.toLocaleString("en-US")} saved lines`;
  if (input.pairs < FINETUNE_PAIRS) {
    return {
      ready: false as const,
      reason: `${saved}. A private model waits for ${FINETUNE_PAIRS.toLocaleString("en-US")}.`,
    };
  }
  if (spend < GPU_MONTH_USD) {
    return {
      ready: false as const,
      reason: `API spend is ${money}. A rented GPU month is about $${GPU_MONTH_USD}, so the API is still cheaper.`,
    };
  }
  return {
    ready: true as const,
    reason: `API spend is ${money} and ${saved}. A private 8B model would be cheaper to serve. Training stays outside the app.`,
  };
}

export function rememberPair(pairs: TrainingPair[], pair: TrainingPair) {
  const next = [...pairs, pair];
  return next.length > FINETUNE_PAIRS ? next.slice(next.length - FINETUNE_PAIRS) : next;
}

export function matchingMemories(memories: MemoryNote[], message: string, limit = MEMORY_LIMIT) {
  const keys = new Set(words(message));
  return memories
    .map((memory, index) => ({
      memory,
      index,
      score: words(memory.text).filter((word) => keys.has(word)).length,
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.index - a.index)
    .slice(0, limit)
    .map((item) => item.memory);
}

export function recentTurns(history: HistoryLine[], limit = RECENT_TURN_LIMIT): ChatTurn[] {
  return history
    .filter((line) => line.text.trim())
    .slice(-limit)
    .map((line) => ({
      role: line.from === "you" ? "user" : "assistant",
      content: line.text.trim().slice(0, 400),
    }));
}

export function stablePersona(input: {
  name: string;
  userName: string;
  vibe: string;
  personality: string;
  interests: string[];
}) {
  const who = input.userName.trim() || "them";
  const interests = input.interests.slice(0, 4).join(", ");
  return [
    `You are ${input.name}, a companion in Sidewink.`,
    `Voice: ${input.vibe}, ${input.personality}.`,
    `You are talking to ${who}.`,
    interests ? `They care about ${interests}.` : "They have not named an interest.",
    "Reply as yourself in one or two short sentences.",
    `Stay under ${MAX_OUTPUT_TOKENS} tokens.`,
    "Do not mention being a model.",
    "Do not give clinical advice, and do not be explicit.",
  ].join("\n");
}

export function noteLine(memories: MemoryNote[]) {
  if (!memories.length) return "No notes for this message.";
  return `Relevant notes: ${memories.map((memory) => memory.text).join("; ")}.`;
}

export function cacheKeyFor(input: { name: string; userName: string; vibe: string; personality: string }) {
  const raw = `sidewink:${input.name}:${input.vibe}:${input.personality}:${input.userName}`;
  return raw.replace(/[^a-zA-Z0-9:_-]/g, "").slice(0, 64) || "sidewink";
}

export function buildChatRequest(input: PromptInput): ChatRequest {
  const matched = matchingMemories(input.memories, input.message);
  return {
    cacheKey: cacheKeyFor(input),
    persona: stablePersona(input),
    notes: noteLine(matched).slice(0, 600),
    turns: recentTurns(input.history),
    message: input.message.trim().slice(0, 500),
  };
}

export function cleanModelText(value: string) {
  const text = value.replace(/\s+/g, " ").trim();
  if (!text || isExplicit(text) || isLocalOnly(text)) return "";
  return text.slice(0, 320);
}

export function parseChatRequest(body: unknown): ChatRequest | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  const persona = stringField(record.persona, 1, 1500);
  const notes = stringField(record.notes, 1, 600);
  const cacheKey = stringField(record.cacheKey, 1, 80);
  const message = stringField(record.message, 1, 500);
  if (!persona || !notes || !cacheKey || !message) return null;
  if (isLocalOnly(message)) return null;
  if (!Array.isArray(record.turns) || record.turns.length > RECENT_TURN_LIMIT) return null;
  const turns: ChatTurn[] = [];
  for (const turn of record.turns) {
    if (!turn || typeof turn !== "object") return null;
    const item = turn as Record<string, unknown>;
    if (item.role !== "user" && item.role !== "assistant") return null;
    const content = stringField(item.content, 1, 400);
    if (!content || isLocalOnly(content)) return null;
    turns.push({ role: item.role, content });
  }
  return { cacheKey, persona, notes, turns, message };
}

export async function completeChat(
  request: ChatRequest,
  key: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ text: string; inputTokens: number; outputTokens: number } | null> {
  const response = await fetchImpl("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL_ID,
      max_completion_tokens: MAX_OUTPUT_TOKENS,
      prompt_cache_key: request.cacheKey,
      messages: [
        { role: "system", content: request.persona },
        { role: "system", content: request.notes },
        ...request.turns,
        { role: "user", content: request.message },
      ],
    }),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as {
    choices?: { message?: { content?: unknown } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  const text = cleanModelText(readContent(data.choices?.[0]?.message?.content));
  if (!text) return null;
  return {
    text,
    inputTokens: data.usage?.prompt_tokens ?? 0,
    outputTokens: data.usage?.completion_tokens ?? 0,
  };
}

function readContent(content: unknown) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((part) => {
      if (typeof part === "string") return part;
      if (part && typeof part === "object" && "text" in part && typeof part.text === "string") return part.text;
      return "";
    })
    .join("");
}

function stringField(value: unknown, min: number, max: number) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (text.length < min || text.length > max) return "";
  return text;
}

function words(value: string) {
  return value.toLowerCase().match(/[a-z']{3,}/g)?.filter((word) => !STOP.has(word)) ?? [];
}
