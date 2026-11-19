import type { ChatRequest } from "./model";
import { apiOrigin, readSessionToken } from "./session";

export async function askModel(
  request: ChatRequest,
): Promise<{ text: string; inputTokens: number; outputTokens: number } | null> {
  try {
    const token = await readSessionToken();
    const headers = new Headers({ "Content-Type": "application/json" });
    if (token) headers.set("authorization", `Bearer ${token}`);
    const response = await fetch(`${apiOrigin()}/api/chat`, {
      method: "POST",
      headers,
      credentials: "include",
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
