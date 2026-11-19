import { Platform } from "react-native";

import type { ChatRequest } from "./model";

export async function askModel(
  request: ChatRequest,
): Promise<{ text: string; inputTokens: number; outputTokens: number } | null> {
  if (Platform.OS !== "web") return null;
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { text?: unknown; inputTokens?: unknown; outputTokens?: unknown };
    if (typeof data.text !== "string" || !data.text.trim()) return null;
    return {
      text: data.text,
      inputTokens: typeof data.inputTokens === "number" ? data.inputTokens : 0,
      outputTokens: typeof data.outputTokens === "number" ? data.outputTokens : 0,
    };
  } catch {
    return null;
  }
}
