import { completeChat, parseChatRequest } from "../../model";

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  const parsed = parseChatRequest(body);
  if (!parsed) return Response.json({ error: "bad-request" }, { status: 400 });
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return Response.json({ error: "unconfigured" }, { status: 503 });
  try {
    const outcome = await completeChat(parsed, key);
    if (!outcome) return Response.json({ error: "unavailable" }, { status: 502 });
    return Response.json(outcome);
  } catch {
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
}
