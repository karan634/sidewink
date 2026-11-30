import { rateLimit, sessionCookie, startDemo } from "../../../lib/auth";
import { clientKey, json } from "../../../lib/http";

export async function POST(request: Request) {
  if (rateLimit(`demo:${clientKey(request)}`, 5)) return json({ error: "Too many attempts. Wait a minute." }, 429);
  try {
    const result = await startDemo();
    return json({ ok: true, token: result.token, user: result.user }, 200, sessionCookie(result.token, 60 * 60 * 24 * 30, request));
  } catch (error) {
    console.error("demo", error instanceof Error ? error.message.replace(/postgres(ql)?:\/\/\S+/gi, "database") : "unavailable");
    return json({ error: "The demo isn't available right now." }, 503);
  }
}
