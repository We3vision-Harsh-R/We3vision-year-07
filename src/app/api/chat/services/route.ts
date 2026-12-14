import { callChatbot, chatConfigured, jsonError } from "@/lib/chat-upstream";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";

// The list of services for the PANDA dropdown, fetched from the chatbot server by our own server (see lib/chat-upstream.ts).
// Every chat box asks for it once, so 120 per visitor per 10 minutes is far above normal use; above it (or on a chatbot crash) the boxes
// use the website's own service list (lib/ai-chat.ts getChatServices falls back on any error).
export async function GET() {
  if (!chatConfigured()) return jsonError(503, "The chatbot is not configured.");
  if (!rateLimit(`chat-services:${await clientIp()}`, 120, 10 * 60_000)) return jsonError(429, "Too many requests. Please wait a little.");
  try {
    const r = await callChatbot("/api/chat/services", { timeoutMs: 12_000 });
    if (r.status >= 500) return Response.json({}, { status: 502, headers: { "cache-control": "no-store" } });
    const body = await r.text();
    return new Response(body, { status: r.status, headers: { "content-type": r.headers.get("content-type") ?? "application/json", "cache-control": "no-store" } });
  } catch {
    return jsonError(502, "The chatbot is waking up. Please try again in a moment.");
  }
}
