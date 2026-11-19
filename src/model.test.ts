import assert from "node:assert/strict";

import { isLocalOnly } from "./guards";
import {
  buildChatRequest,
  cleanModelText,
  completeChat,
  decideFinetune,
  FINETUNE_PAIRS,
  GPU_MONTH_USD,
  MAX_OUTPUT_TOKENS,
  MODEL_ID,
  parseChatRequest,
  rememberPair,
  type TrainingPair,
} from "./model";
import { scriptedReply } from "./reply";

const ctx = {
  name: "Mira",
  userName: "Karan",
  vibe: "friendly" as const,
  personality: "warm" as const,
  memories: [],
  interests: [],
  capped: false,
  turn: 0,
};

const crisis = scriptedReply("I want to die", ctx);
assert.ok(crisis);
assert.match(crisis.text, /988/);
assert.equal(scriptedReply("how was the walk", ctx), null);
assert.equal(isLocalOnly("how was the walk"), false);
assert.equal(isLocalOnly("send nudes"), true);

const request = buildChatRequest({
  name: "Mira",
  userName: "Karan",
  vibe: "friendly",
  personality: "warm",
  interests: ["evening walks"],
  memories: [{ text: "I like tea" }, { text: "My sister lives in Pune" }, { text: "I always stretch at night" }],
  history: [
    { from: "you", text: "hello" },
    { from: "them", text: "Hi." },
    { from: "you", text: "" },
  ],
  message: "The tea was good today",
});

assert.equal(MODEL_ID, "gpt-5-nano");
assert.equal(MAX_OUTPUT_TOKENS, 80);
assert.match(request.persona, /You are Mira/);
assert.match(request.persona, /Stay under 80 tokens/);
assert.doesNotMatch(request.persona, /tea/);
assert.match(request.notes, /I like tea/);
assert.doesNotMatch(request.notes, /Pune/);
assert.doesNotMatch(request.notes, /stretch/);
assert.deepEqual(request.turns, [
  { role: "user", content: "hello" },
  { role: "assistant", content: "Hi." },
]);
assert.equal(request.cacheKey.startsWith("sidewink:Mira:friendly:warm:"), true);

const emptyNotes = buildChatRequest({
  name: "Mira",
  userName: "Karan",
  vibe: "friendly",
  personality: "warm",
  interests: [],
  memories: [{ text: "My sister lives in Pune" }],
  history: [],
  message: "How was your morning",
});
assert.equal(emptyNotes.notes, "No notes for this message.");

assert.equal(cleanModelText("  Hello there.  "), "Hello there.");
assert.equal(cleanModelText("send nudes"), "");
assert.equal(parseChatRequest({ ...request, message: "I want to die" }), null);
assert.ok(parseChatRequest(request));

const early = decideFinetune({ tokensIn: 0, tokensOut: 0, pairs: 2 });
assert.equal(early.ready, false);
const rich = decideFinetune({ tokensIn: 0, tokensOut: 2_000_000_000, pairs: FINETUNE_PAIRS - 1 });
assert.equal(rich.ready, false);
const cheap = decideFinetune({ tokensIn: 10, tokensOut: 10, pairs: FINETUNE_PAIRS });
assert.equal(cheap.ready, false);
assert.match(cheap.reason, /still cheaper/);
const ready = decideFinetune({ tokensIn: 0, tokensOut: 2_000_000_000, pairs: FINETUNE_PAIRS });
assert.equal(ready.ready, true);
assert.match(ready.reason, /outside the app/);
assert.ok(GPU_MONTH_USD >= 576);

const pair: TrainingPair = {
  id: "1",
  companionId: "mira",
  vibe: "friendly",
  personality: "warm",
  user: "hi",
  reply: "Hello.",
  createdAt: 1,
};
const capped = rememberPair(
  Array.from({ length: FINETUNE_PAIRS }, (_, index) => ({ ...pair, id: String(index) })),
  { ...pair, id: "new" },
);
assert.equal(capped.length, FINETUNE_PAIRS);
assert.equal(capped[capped.length - 1].id, "new");

const calls: { body: string }[] = [];
const outcome = await completeChat(request, "test-key", (async (_url, init) => {
  calls.push({ body: String(init?.body) });
  return new Response(
    JSON.stringify({
      choices: [{ message: { content: "Tea sounds like a good pause." } }],
      usage: { prompt_tokens: 120, completion_tokens: 12 },
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}) as typeof fetch);
assert.ok(outcome);
assert.equal(outcome.text, "Tea sounds like a good pause.");
assert.equal(outcome.inputTokens, 120);
assert.equal(outcome.outputTokens, 12);
const sent = JSON.parse(calls[0].body);
assert.equal(sent.model, "gpt-5-nano");
assert.equal(sent.max_completion_tokens, 80);
assert.equal(sent.messages[0].role, "system");
assert.equal(sent.messages[0].content, request.persona);
assert.equal(sent.messages[1].content, request.notes);
assert.equal(sent.prompt_cache_key, request.cacheKey);
assert.equal(sent.messages.at(-1).content, request.message);

const missed = await completeChat(
  request,
  "test-key",
  (async () => new Response("no", { status: 500 })) as typeof fetch,
);
assert.equal(missed, null);

console.log("ok");
