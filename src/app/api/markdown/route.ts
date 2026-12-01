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

  // the page is read from this same server (the address this request came to); the public address is only written into the Markdown
  const self = new URL(request.url).origin;
  const origin = siteOrigin(request);
  let res: Response;
  try {
    res = await fetch(`${self}${path}`, { headers: { Accept: "text/html", "User-Agent": "We3vision-markdown/1.0" }, redirect: "follow", signal: AbortSignal.timeout(20000) });
  } catch {
    return new Response("The page could not be read right now.", { status: 502, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  if (!res.ok || !/text\/html/i.test(res.headers.get("content-type") ?? "")) return new Response("Not found", { status: res.status === 404 ? 404 : 502, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const markdown = htmlToMarkdown(await res.text(), `${origin}${path === "/" ? "" : path}` || origin);
  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Signal": "search=yes, ai-input=yes, ai-train=no",
      "X-Markdown-Tokens": String(Math.ceil(markdown.length / 4)),
      Vary: "Accept",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "X-Robots-Tag": "noindex",
    },
  });
}
