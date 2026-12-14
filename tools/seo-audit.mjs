// SEO AUDIT: finds the pages that Google might NOT index and tells you why.
//   node tools/seo-audit.mjs https://www.we3vision.com      (the live site)
//   node tools/seo-audit.mjs http://localhost:1010          (the dev server)
// It reads /sitemap.xml and checks every page: the HTTP status, noindex (meta tag or header), the canonical address, the title, the description,
// exactly one <h1>, structured data and internal links. A page that fails a rule marked "BLOCKS" will not be indexed; "WARN" only lowers quality.
// It also lists the pages that the site links to but that are missing in the sitemap. It also fails on
// a repeated title or canonical, a broken internal link, a one-way hreflang and a [CONFIRM] placeholder. The exit code is 1 on any of these.

const base = (process.argv[2] ?? "http://localhost:1010").replace(/\/+$/, "");
const ua = { "User-Agent": "We3vision-SEO-Audit/1.0" };

const get = async (url) => {
  try {
    const res = await fetch(url, { headers: ua, redirect: "manual" });
    const body = res.status >= 300 && res.status < 400 ? "" : await res.text();
    return { status: res.status, headers: res.headers, body };
  } catch (e) {
    return { status: 0, headers: new Headers(), body: "", error: String(e) };
  }
};

const sm = await get(`${base}/sitemap.xml`);
if (sm.status !== 200) {
  console.error(`Could not read ${base}/sitemap.xml (HTTP ${sm.status}). Is the server running?`);
  process.exit(2);
}
const urls = [...sm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const path = (u) => { try { return new URL(u).pathname || "/"; } catch { return u; } };
console.log(`Sitemap: ${urls.length} addresses\n`);

const rows = [];
const linked = new Set();
const hreflang = new Map(); // path -> [[language, path]]
const seen = { canonical: new Map(), title: new Map() };
for (const url of urls) {
  const target = url.startsWith("http") ? url.replace(/^https?:\/\/[^/]+/, base) : url;
  const r = await get(target);
  const issues = [];
  const html = r.body;
  const metaRobots = (html.match(/<meta[^>]+name=["']robots["'][^>]*>/i) ?? [""])[0];
  const xrobots = r.headers.get("x-robots-tag") ?? "";
  const canonical = (html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i) ?? [])[1] ?? "";
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) ?? [])[1]?.trim() ?? "";
  const desc = (html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i) ?? [])[1] ?? "";
  const h1 = (html.match(/<h1[\s>]/gi) ?? []).length;
  if (r.status !== 200) issues.push(`BLOCKS HTTP ${r.status}`);
  if (/noindex/i.test(metaRobots) || /noindex/i.test(xrobots)) issues.push("BLOCKS noindex");
  if (!canonical) issues.push("WARN no canonical");
  else if (path(canonical) !== path(url)) issues.push(`WARN canonical points to ${path(canonical)}`);
  if (!title || title === "We3vision") issues.push("WARN default or missing title");
  else if (title.length > 70) issues.push(`WARN title ${title.length} chars (over 70)`);
  if (!desc) issues.push("WARN no description");
  else if (desc.length < 70 || desc.length > 170) issues.push(`WARN description ${desc.length} chars (70-170 is best)`);
  if (h1 !== 1) issues.push(`WARN ${h1} h1 tags (one is best)`);
  if (!/application\/ld\+json/.test(html)) issues.push("WARN no structured data");
  for (const m of html.matchAll(/<a[^>]+href=["'](\/[^"'#?]*)["']/gi)) linked.add(m[1].replace(/\/$/, "") || "/");
  for (const [kind, value] of [["canonical", canonical], ["title", title]]) {
    if (!value) continue;
    const first = seen[kind].get(value);
    if (first) issues.push(`FAIL same ${kind} as ${first}`);
    else seen[kind].set(value, path(url));
  }
  if (/\[CONFIRM/i.test(html)) issues.push("FAIL unconfirmed placeholder on the page");
  const alt = [...html.matchAll(/<link[^>]+rel=["']alternate["'][^>]*>/gi)]
    .map((m) => [(m[0].match(/hreflang=["']([^"']+)["']/i) ?? [])[1], (m[0].match(/href=["']([^"']+)["']/i) ?? [])[1]])
    .filter(([l, h]) => l && h)
    .map(([l, h]) => [l, path(h)]);
  if (alt.length) hreflang.set(path(url), alt);
  rows.push({ url: path(url), status: r.status, issues });
}

// hreflang: every address it names must be a page of the set that names this page back
for (const [from, alt] of hreflang) {
  const row = rows.find((r) => r.url === from);
  if (!alt.some(([, to]) => to === from)) row.issues.push("FAIL hreflang does not include the page itself");
  for (const [lang, to] of alt) if (!hreflang.get(to)?.some(([, back]) => back === from)) row.issues.push(`FAIL hreflang ${lang} -> ${to} does not link back`);
}

// internal links that lead nowhere
const skipLink = /^\/(admin|api|_next|preview)(\/|$)/i;
const broken = [];
for (const p of linked) {
  if (skipLink.test(p) || urls.some((u) => (path(u).replace(/\/$/, "") || "/") === p)) continue;
  const r = await get(`${base}${p}`);
  if (r.status === 0 || r.status >= 400) broken.push(`${p} (HTTP ${r.status})`);
}

let fails = 0;
let blocks = 0;
for (const r of rows) {
  const bad = r.issues.filter((i) => i.startsWith("BLOCKS"));
  if (bad.length) blocks += 1;
  if (r.issues.some((i) => i.startsWith("FAIL"))) fails += 1;
  console.log(`${r.issues.length === 0 ? "OK   " : bad.length ? "FAIL " : "WARN "} ${r.url}${r.issues.length ? "\n        " + r.issues.join("\n        ") : ""}`);
}

const inMap = new Set(urls.map((u) => path(u).replace(/\/$/, "") || "/"));
const skip = /^\/(admin|api|_next|preview|images|brand|media)(\/|$)|\.[a-z0-9]+$/i;
const missing = [...linked].filter((p) => !inMap.has(p) && !skip.test(p));
if (missing.length) console.log(`\nLinked from the pages but NOT in the sitemap (check them):\n  ${missing.sort().join("\n  ")}`);

if (broken.length) console.log(`\nBroken internal links:\n  ${broken.sort().join("\n  ")}`);

const robots = await get(`${base}/robots.txt`);
console.log(`\nrobots.txt: HTTP ${robots.status}${/Sitemap:/i.test(robots.body) ? ", lists the sitemap" : ", does NOT list the sitemap"}${/Disallow:\s*\/\s*$/m.test(robots.body) ? ", BLOCKS the whole site!" : ""}`);
console.log(`\n${rows.length} pages checked: ${rows.filter((r) => r.issues.length === 0).length} OK, ${blocks} block indexing, ${fails} with errors, ${broken.length} broken links, ${rows.filter((r) => r.issues.length && !r.issues.some((i) => i.startsWith("BLOCKS"))).length} with warnings.`);
process.exit(blocks || fails || broken.length ? 1 : 0);
