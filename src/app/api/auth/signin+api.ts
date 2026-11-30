import { rateLimit, sessionCookie, signInAccount } from "../../../lib/auth";
import { cleanEmail, clientKey, json, readJson } from "../../../lib/http";

export async function POST(request: Request) {
  if (rateLimit(`signin:${clientKey(request)}`)) return json({ error: "Too many attempts. Wait a minute." }, 429);
  const body = await readJson(request);
  const email = cleanEmail(body?.email);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || password.length < 8 || password.length > 128) return json({ error: "That email and password don't match." }, 400);
  const result = await signInAccount(email, password);
  if ("error" in result && result.error === "Confirm your email first.") {
    return json({ error: result.error, email: result.email, delivered: result.delivered, mail: result.mail }, 403);
  }
  if ("error" in result) return json({ error: result.error }, 401);
  return json({ ok: true, token: result.token, user: result.user }, 200, sessionCookie(result.token, 60 * 60 * 24 * 30, request));
}
