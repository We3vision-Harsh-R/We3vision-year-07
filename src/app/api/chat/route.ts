import { callChatbot, chatConfigured, jsonError } from "@/lib/chat-upstream";
import { rateLimit, siteLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";

// A message to the chatbot, sent on by our own server (see lib/chat-upstream.ts): no CORS, a time limit, and a friendly error when the
// chatbot server is asleep. Same-origin pages only, JSON only, small messages only, 30 messages per visitor per 10 minutes.
// Only the four fields the site sends (lib/ai-chat.ts askBot) are passed on; a server error of the chatbot is not shown to the visitor.
const MAX = 6 * 1024; // the whole body
const MAX_MESSAGE = 2000; // the chat boxes allow 400 characters, plus the "(about: service)" suffix
const MAX_ID = 200;

const optId = (v: unknown): v is string | null | undefined => v == null || (typeof v === "string" && v.length <= MAX_ID);

export async function POST(req: Request) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return new Response(null, { status: 403 });
  if (!chatConfigured()) return jsonError(503, "The chatbot is not configured.");
  if (!(req.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) return jsonError(415, "Please send JSON.");
  if (Number(req.headers.get("content-length") ?? 0) > MAX) return jsonError(413, "That message is too long.");
  if (!rateLimit(`chat:${await clientIp()}`, 30, 10 * 60_000) || !siteLimit("chat", 600, 10 * 60_000)) return jsonError(429, "Too many messages. Please wait a little.");

  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return jsonError(400, "Please enter a message.");
  }
  if (raw.length > MAX) return jsonError(413, "That message is too long.");
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return jsonError(400, "Please enter a message.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return jsonError(400, "Please enter a message.");
  const { message, user_id, session_id, selected_service_id } = data as Record<string, unknown>;
  if (typeof message !== "string" || !message.trim()) return jsonError(400, "Please enter a message.");
  if (message.length > MAX_MESSAGE) return jsonError(413, "That message is too long.");
  if (!optId(user_id) || !optId(session_id) || !optId(selected_service_id)) return jsonError(400, "Please enter a message.");

  try {
    const r = await callChatbot("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message, user_id, session_id, selected_service_id }),
    });
    // a crash of the chatbot server may carry internal details: the visitor gets the normal "could not get a response" text instead
    if (r.status >= 500) return Response.json({}, { status: 502, headers: { "cache-control": "no-store" } });
    const body = await r.text();
    return new Response(body, { status: r.status, headers: { "content-type": r.headers.get("content-type") ?? "application/json", "cache-control": "no-store" } });
  } catch {
    return jsonError(502, "The chatbot is waking up. Please try again in a moment.");
  }
}
