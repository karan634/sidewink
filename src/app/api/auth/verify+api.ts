import { rateLimit, resendVerification, sessionCookie, verifyEmail } from "../../../lib/auth";
import { cleanCode, cleanEmail, clientKey, json, readJson } from "../../../lib/http";

export async function POST(request: Request) {
  if (rateLimit(`verify:${clientKey(request)}`)) return json({ error: "Too many attempts. Wait a minute." }, 429);
  const body = await readJson(request);
  const email = cleanEmail(body?.email);
  if (body?.resend === true) {
    if (!email) return json({ error: "Enter the email on the account." }, 400);
    const sent = await resendVerification(email);
    return json({ ok: true, delivered: sent.delivered, mail: "mail" in sent ? sent.mail : undefined });
  }
  const code = cleanCode(body?.code);
  if (!email || !code) return json({ error: "Enter the 6-digit code." }, 400);
  const result = await verifyEmail(email, code);
  if ("error" in result) return json({ error: result.error }, 400);
  return json({ ok: true, token: result.token, user: result.user }, 200, sessionCookie(result.token, 60 * 60 * 24 * 30, request));
}
