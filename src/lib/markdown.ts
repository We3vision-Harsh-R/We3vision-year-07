// HTML to Markdown for AI agents (served when a request says "Accept: text/markdown", see proxy.ts and app/api/markdown/route.ts).
// A page of this website is a lot of HTML (scripts, animation layers, menus) for a small amount of text; the Markdown keeps what an agent reads:
// the title, the description, the headings, the paragraphs, the lists, the links and the tables of the main part of the page. It is a plain
// converter (no library): it does not run scripts, so it only sees what the server sent.

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", copy: "©", rupee: "₹" };
const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);

const text = (html: string) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

export function htmlToMarkdown(html: string, pageUrl: string): string {
  const title = text((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1] ?? "");
  const desc = decode(((html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i) ?? html.match(/<meta[^>]+content="([^"]*)"[^>]+name="description"/i)) ?? [])[1] ?? "");
  let body = (html.match(/<main[\s\S]*?<\/main>/i) ?? html.match(/<body[\s\S]*<\/body>/i) ?? [html])[0];
  body = body
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|svg|noscript|template|iframe|canvas|video|audio|select|option|textarea|input)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(input|img|source|link|meta)\b[^>]*>/gi, " ")
    .replace(/<[^>]+(?:aria-hidden="true"|hidden(?:="")?)[^>]*>[\s\S]*?<\/(?:span|i|div)>/gi, " ");
  const abs = (href: string) => {
    try {
      return new URL(decode(href), pageUrl).toString();
    } catch {
      return "";
    }
  };
  body = body
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, inner: string) => {
      const label = text(inner);
      const url = /^(#|javascript:)/i.test(href) ? "" : abs(href);
      return label ? (url ? ` [${label}](${url}) ` : ` ${label} `) : " ";
    })
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n: string, inner: string) => `\n\n${"#".repeat(+n)} ${text(inner.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"))}\n\n`)
    .replace(/<li\b[^>]*>/gi, "\n- ")
    .replace(/<\/(tr)>/gi, "\n")
    .replace(/<\/(td|th)>/gi, " | ")
    .replace(/<(br|hr)\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|article|header|footer|ul|ol|table|blockquote|figure|nav|details|summary|dl|dd|dt|address|form|fieldset)>/gi, "\n\n")
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, "**$2**")
    .replace(/<[^>]+>/g, "");
  const lines = decode(body)
    .split("\n")
    .map((l) => l.replace(/[ \t\u00a0]+/g, " ").trim())
    .filter((l, i, a) => l || (a[i - 1] ?? "x"));
  const out: string[] = [];
  for (const l of lines) if (l || out[out.length - 1] !== "") out.push(l);
  // the same line twice in a row (an animated word, a screen-reader copy) is written once
  const dedup = out.filter((l, i) => !(l && l === out[i - 1])).filter((l) => !/^-\s*$/.test(l));
  const head = [`# ${title || pageUrl}`, desc ? `\n> ${desc}` : "", `\nSource: ${pageUrl}`, ""].filter((x, i) => i === 0 || x).join("\n");
  return `${head}\n\n---\n\n${dedup.join("\n").trim()}\n`;
}

/** true when the request asks for Markdown more than for HTML ("Accept: text/markdown", or "text/markdown, text/html;q=0.8") */
export function wantsMarkdown(accept: string | null): boolean {
  if (!accept || !/text\/markdown/i.test(accept)) return false;
  const parts = accept.split(",").map((p, i) => {
    const [type, ...params] = p.trim().split(";");
    const q = params.map((x) => x.trim()).find((x) => x.startsWith("q="));
    return { type: type.toLowerCase(), q: q ? Number(q.slice(2)) : 1, i };
  });
  const md = parts.find((p) => p.type === "text/markdown");
  const html = parts.find((p) => p.type === "text/html");
  if (!md || md.q <= 0) return false;
  if (!html) return true;
  return md.q > html.q || (md.q === html.q && md.i < html.i);
}
