// DEAD CSS (find, and with --write remove): rules whose class names are written nowhere in the source (no .tsx/.ts/.js/.json/.md/.html/.svg of src and public),
// not even as the start of a template string like `fs-${n}`. A rule is removed only when EVERY selector of it needs such a class.
//   node tools/dead-css.mjs src/app/globals.css          list what would go (per family)
//   node tools/dead-css.mjs src/app/globals.css --write   remove it (only top-level rules and rules inside @media / @supports; keyframes stay)
// Always prove it afterwards with: node tools/style-diff.mjs diff <old-url> <new-url>  (two production builds).
import fs from "node:fs";
import path from "node:path";

const file = process.argv[2];
const WRITE = process.argv.includes("--write");
const SAFE = new Set((process.env.DEAD_CSS_KEEP ?? "").split(",").filter(Boolean)); // class names or prefixes to keep (comma separated)

const walk = (d, out = []) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (["node_modules", "generated"].includes(e.name) || e.name.startsWith(".next")) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};
const sources = [...walk("src"), ...walk("public")].filter((f) => /\.(tsx?|jsx?|mjs|json|md|html|svg)$/.test(f));
const tokens = new Set();
const prefixes = new Set();
for (const f of sources) {
  const t = fs.readFileSync(f, "utf8");
  for (const m of t.matchAll(/[A-Za-z0-9_][A-Za-z0-9_-]*/g)) tokens.add(m[0]);
  for (const m of t.matchAll(/([A-Za-z0-9_-]+-)\$\{/g)) prefixes.add(m[1]);
  for (const m of t.matchAll(/["'`]([A-Za-z0-9_-]+-)["'`]\s*\+/g)) prefixes.add(m[1]);
  for (const m of t.matchAll(/["'`]([A-Za-z0-9_-]+-)["'`]\s*,\s*[A-Za-z]/g)) prefixes.add(m[1]);
}
const isUsed = (c) => tokens.has(c) || [...prefixes].some((p) => c.startsWith(p)) || [...SAFE].some((s) => c === s || c.startsWith(s));
const classesOf = (sel) => [...sel.matchAll(/\.([A-Za-z_][A-Za-z0-9_-]*)/g)].map((x) => x[1]);
// a selector is dead when it needs at least one class that is nowhere in the source
const selDead = (sel) => {
  const cl = classesOf(sel);
  return cl.length > 0 && cl.some((c) => !isUsed(c));
};

const raw = fs.readFileSync(file, "utf8");
const crlf = raw.includes("\r\n");
const text = raw.replace(/\r\n/g, "\n");
const KEEP = /^\s*@(font-face|keyframes|property|import|charset|layer|theme|source|custom-variant|utility|plugin)|^\s*[0-9.]+%|^\s*(from|to)\s*$/;

// walk the text; remove a flat rule (selector list { declarations }) when all its selectors are dead. Comments are kept as they are.
let out = "";
let i = 0;
let removedBytes = 0;
const fam = new Map();
const examples = new Map();
const rule = /([^{}]*)\{([^{}]*)\}/y;
while (i < text.length) {
  // copy comments untouched
  if (text.startsWith("/*", i)) {
    const end = text.indexOf("*/", i + 2);
    const stop = end < 0 ? text.length : end + 2;
    out += text.slice(i, stop);
    i = stop;
    continue;
  }
  rule.lastIndex = i;
  const m = rule.exec(text);
  if (m && !/\/\*/.test(m[1])) {
    const head = m[1];
    if (!KEEP.test(head) && !/@/.test(head)) {
      const sels = head.split(",").map((s) => s.trim()).filter(Boolean);
      if (sels.length && sels.every(selDead)) {
        removedBytes += m[0].length;
        const k = (classesOf(sels[0])[0] ?? "?").split("-")[0];
        fam.set(k, (fam.get(k) ?? 0) + m[0].length);
        if (!examples.has(k)) examples.set(k, sels[0].replace(/\s+/g, " ").slice(0, 50));
        i += m[0].length;
        // swallow the blank line left behind
        while (text[i] === "\n" && out.endsWith("\n\n")) i++;
        continue;
      }
    }
    out += m[0];
    i += m[0].length;
    continue;
  }
  // a block opener such as @media (...) { : copy up to and including the "{"
  const brace = text.indexOf("{", i);
  const close = text.indexOf("}", i);
  if (brace >= 0 && (close < 0 || brace < close)) {
    out += text.slice(i, brace + 1);
    i = brace + 1;
  } else if (close >= 0) {
    out += text.slice(i, close + 1);
    i = close + 1;
  } else {
    out += text.slice(i);
    i = text.length;
  }
}
console.log(`${file}: ${removedBytes} bytes in dead rules`);
console.log([...fam.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v} (${examples.get(k)})`).join("\n"));
if (WRITE) fs.writeFileSync(file, crlf ? out.replace(/\n/g, "\r\n") : out);
