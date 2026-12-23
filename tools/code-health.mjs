// CODE HEALTH: stops the two kinds of waste that were cleaned on 2026-12-23 from coming back.
//   1. a stylesheet that holds the same top-level block twice (word for word)
//   2. a source file under src/ that nothing imports
// Run: node tools/code-health.mjs (part of npm run guard).
import fs from "node:fs";
import path from "node:path";

const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`])) : []);
const all = walk("src").filter((f) => !f.startsWith("src/generated"));
const problems = [];

for (const f of all.filter((f) => f.endsWith(".css"))) {
  const t = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const seen = new Set();
  let depth = 0;
  let start = 0;
  let quote = "";
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) {
      const block = t.slice(start, i + 1).replace(/\s+/g, " ").trim();
      start = i + 1;
      if (seen.has(block) && !block.startsWith("@font-face") && !block.startsWith("@layer")) problems.push(`${f}: repeated block "${block.slice(0, 60)}"`);
      seen.add(block);
    } else if (c === ";" && depth === 0) start = i + 1;
  }
}

const known = new Set(all);
const resolve = (from, spec) => {
  const base = spec.startsWith("@/") ? `src/${spec.slice(2)}` : spec.startsWith(".") ? path.posix.join(path.posix.dirname(from), spec) : null;
  if (!base) return null;
  return ["", ".ts", ".tsx", ".css", ".json", "/index.ts", "/index.tsx"].map((e) => base + e).find((p) => known.has(p)) ?? null;
};
const entries = [
  ...all.filter((f) => f.startsWith("src/app/") || /^src\/(middleware|proxy|instrumentation[\w-]*)\.ts$/.test(f) || /\.test\.ts$/.test(f) || f.endsWith(".d.ts") || f.startsWith("src/test/")),
  ...["prisma", "tools", "scripts"].flatMap(walk).filter((f) => /\.(ts|mjs)$/.test(f)),
  ...["next.config.ts", "prisma.config.ts"].filter((f) => fs.existsSync(f)),
];
const reached = new Set(entries);
const queue = [...entries];
while (queue.length) {
  const f = queue.pop();
  for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:from\s+|import\s*\(\s*|import\s+|@import\s+|require\(\s*)["']([^"']+)["']/g)) {
    const r = resolve(f, m[1]);
    if (r && !reached.has(r)) {
      reached.add(r);
      queue.push(r);
    }
  }
}
for (const f of all) if (/\.(tsx?|css)$/.test(f) && !reached.has(f)) problems.push(`${f}: nothing imports this file (delete it, or import it)`);

if (problems.length) {
  console.error(`code health: ${problems.length} problem(s)\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log("code health: clean");
