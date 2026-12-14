import { ipOf, siteOrigin } from "@/lib/ai-content/server/http";
import { htmlToMarkdown } from "@/lib/markdown";
import { rateLimit } from "@/lib/rate-limit";

// The Markdown copy of a public page, for AI agents. proxy.ts sends a page request here when it says "Accept: text/markdown" (the address in the
// browser stays the same), and /index.md is the same for the home page. The page is read from this same website as plain HTML and converted
// (lib/markdown.ts), so the Markdown never says anything that the page does not say. Admin, API, preview and phone-preview addresses are refused.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const PRIVATE = /^\/(admin|api|preview|m\/preview|_next)(\/|$)/;

export async function GET(request: Request) {
  // after a rewrite the request can still carry the ORIGINAL address (the page the agent asked for) or the ?path= of the rewrite: both are understood
  const u = new URL(request.url);
  const path = u.pathname === "/api/markdown" ? (u.searchParams.get("path") ?? "/") : u.pathname === "/index.md" ? "/" : u.pathname;
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("..") || PRIVATE.test(path) || path.length > 300) return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  if (!rateLimit(`markdown:${ipOf(request)}`, 90, 60_000)) return new Response("Too many requests", { status: 429, headers: { "Retry-After": "60" } });

  // Where to read the page from, in this order. Behind the host's proxy the address a request "came to" is often not reachable from the server
  // itself (that gave 502 on the live site), so the local port is tried first, then the public address, then the request's own address.
  const origin = siteOrigin(request);
  const local = process.env.PORT ? [`http://127.0.0.1:${process.env.PORT}`] : [];
  let res: Response | null = null;
  for (const base of new Set([...local, origin, new URL(request.url).origin])) {
    try {
      res = await fetch(`${base}${path}`, { headers: { Accept: "text/html", "User-Agent": "We3vision-markdown/1.0" }, redirect: "follow", signal: AbortSignal.timeout(8000) });
    } catch (e) {
      console.warn(`[markdown] ${base}${path} could not be read: ${e instanceof Error ? e.message : e}`);
      continue;
    }
    if (res.ok || res.status === 404) break;
  }
  if (!res) return new Response("The page could not be read right now.", { status: 502, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  if (!res.ok || !/text\/html/i.test(res.headers.get("content-type") ?? "")) return new Response("Not found", { status: res.status === 404 ? 404 : 502, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const markdown = htmlToMarkdown(await res.text(), `${origin}${path === "/" ? "" : path}` || origin);
  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Signal": "search=yes, ai-input=yes, ai-train=no",
      "X-Markdown-Tokens": String(Math.ceil(markdown.length / 4)),
      Vary: "Accept",
      "Cache-Control": "private, max-age=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
