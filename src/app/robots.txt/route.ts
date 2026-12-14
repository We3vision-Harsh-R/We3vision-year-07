// robots.txt. Everything public may be crawled; the admin panel, the draft previews and the API are private.
// The search and answer crawlers of AI products are named on purpose, so the rule is visible and cannot be lost by accident:
//   OAI-SearchBot (ChatGPT search), ChatGPT-User (a person asks ChatGPT to open a page), PerplexityBot (Perplexity search), Claude-SearchBot.
// These are SEARCH crawlers: they find and quote pages in answers. A named group replaces the "*" group for that crawler, so the private paths and the
// Content-Signal line are repeated in it.
// Content-Signal (contentsignals.org, owner decision 2026-12-01): says how the content may be used after it is crawled.
//   search=yes    : may be indexed and shown in search results
//   ai-input=yes  : may be used as input to answer a question (RAG, grounding, AI search answers)
//   ai-train=no   : may NOT be used to train or fine-tune AI models
// It is a statement of preference (like robots.txt itself), not a technical block. To change it, edit CONTENT_SIGNAL below.
// (This is a route and not robots.ts because the metadata file format has no place for the Content-Signal line.)
export const dynamic = "force-static";

const PRIVATE = ["/admin", "/preview", "/m/preview", "/api/"];
const SEARCH_BOTS = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Claude-SearchBot"];
const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=no";

export function GET() {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:1010").replace(/\/+$/, "");
  const group = (agents: string[]) => [...agents.map((a) => `User-Agent: ${a}`), `Content-Signal: ${CONTENT_SIGNAL}`, "Allow: /", ...PRIVATE.map((p) => `Disallow: ${p}`)].join("\n");
  const body = [group(["*"]), group(SEARCH_BOTS), `Sitemap: ${base}/sitemap.xml`, ""].join("\n\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
