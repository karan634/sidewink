import { rateLimit, sessionCookie, startBypass } from "../../../lib/auth";
import { clientKey, json } from "../../../lib/http";

export async function POST(request: Request) {
  if (rateLimit(`bypass:${clientKey(request)}`, 8)) return json({ error: "Too many attempts. Wait a minute." }, 429);
  try {
    const result = await startBypass();
    if ("error" in result) return json({ error: result.error }, 503);
    return json({ ok: true, token: result.token, user: result.user }, 200, sessionCookie(result.token, 60 * 60 * 24 * 30, request));
  } catch (error) {
    console.error("bypass", error instanceof Error ? error.message.replace(/postgres(ql)?:\/\/\S+/gi, "database") : "unavailable");
    return json({ error: "The test sign-in isn't available right now." }, 503);
  }
}
