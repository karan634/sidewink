import { confirmReset, rateLimit, requestReset, sessionCookie } from "../../../lib/auth";
import { cleanCode, cleanEmail, cleanPassword, clientKey, json, readJson } from "../../../lib/http";

export async function POST(request: Request) {
  if (rateLimit(`reset:${clientKey(request)}`)) return json({ error: "Too many attempts. Wait a minute." }, 429);
  const body = await readJson(request);
  const email = cleanEmail(body?.email);
  if (!email) return json({ error: "Enter the email on the account." }, 400);
  const code = cleanCode(body?.code);
  if (!code) {
    const result = await requestReset(email);
    return json({ ok: true, delivered: result.delivered, mail: "mail" in result ? result.mail : undefined });
  }
  const password = cleanPassword(body?.password);
  if (!password) return json({ error: "Use at least 8 characters." }, 400);
  const result = await confirmReset(email, code, password);
  if ("error" in result) return json({ error: result.error }, 400);
  return json({ ok: true, token: result.token, user: result.user }, 200, sessionCookie(result.token, 60 * 60 * 24 * 30, request));
}
