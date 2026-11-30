// Type and spacing normaliser used once on 2026-11-29 (owner: "same spacing and fonts on the whole site, colours untouched").
// node tools/tidy-css.mjs . --write   (scans src/app/globals.css and src/styles/*.css, not admin files; the phone and mobile files only with --phone; safe to run again)
import fs from "node:fs";
import path from "node:path";
const repo = process.argv[2];
const WRITE = process.argv.includes("--write");
const files = [path.join(repo, "src/app/globals.css"), ...fs.readdirSync(path.join(repo, "src/styles")).filter((f) => f.endsWith(".css")).map((f) => path.join(repo, "src/styles", f))].filter((f) => !/admin|gta/i.test(path.basename(f)) && (process.argv.includes("--phone") ? /phone|mobile/i.test(path.basename(f)) : !/phone|mobile/i.test(path.basename(f))));

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".css") ? [path.join(d, e.name)] : []));
if (process.argv.includes("--phone")) files.push(...walk(path.join(repo, "src/app/(m)")));
const snapFont = (px) => {
  if (px > 24.5) return px;
  if (px < 14.5) return 14;
  if (px < 15) return 14;
  if (px <= 15.8) return 16;
  if (px <= 16.05) return 16;
  if (px <= 17.5) return 17;
  if (px <= 19.4) return 18;
  if (px <= 21.5) return 20;
  if (px <= 23.5) return 22;
  return 24;
};
const fmt = (px, unit) => (unit === "px" ? `${px}px` : `${+(px / 16).toFixed(4)}rem`);
const toPx = (v, unit) => (unit === "px" ? v : v * 16);
const snapSpace = (px) => {
  if (px <= 2) return px;
  if (Number.isInteger(px) && px % 2 === 0) return px;
  const r = Math.round(px / 4) * 4;
  return r === 0 ? 4 : r;
};

const stats = { font: 0, weight: 0, upper: 0, neg: 0, space: 0 };
const log = {};
const bump = (k, f) => { stats[k]++; (log[f] ||= {})[k] = (log[f][k] || 0) + 1; };

for (const f of files) {
  const raw = fs.readFileSync(f, "utf8");
  const crlf = raw.includes("\r\n");
  let s = raw.replace(/\r\n/g, "\n");
  const base = path.basename(f);

  // flat blocks only: selector { declarations }
  s = s.replace(/([^{}]*)\{([^{}]*)\}/g, (all, sel, body) => {
    if (/@font-face|@keyframes|@property/.test(sel)) return all;
    const keepSpace = /\.bm-item\b/.test(sel); // blog masonry reads this padding in JS
    let b = body;

    // 1) font-size on the scale (plain px/rem only)
    b = b.replace(/(^|[;\s])font-size\s*:\s*([0-9.]+)(px|rem)(\s*!important)?\s*(?=;|$)/g, (m, pre, n, unit, imp) => {
      const px = toPx(parseFloat(n), unit);
      const to = snapFont(px);
      if (Math.abs(to - px) < 0.01) return m;
      bump("font", base);
      return `${pre}font-size: ${fmt(to, unit)}${imp ?? ""}`;
    });

    // 2) weights never heavier than 600
    b = b.replace(/(^|[;\s])font-weight\s*:\s*(650|700|800|900)(\s*!important)?\s*(?=;|$)/g, (m, pre, w, imp) => {
      bump("weight", base);
      return `${pre}font-weight: 600${imp ?? ""}`;
    });

    // 3) tracked uppercase labels -> sentence case, no tracking
    const up = /text-transform\s*:\s*uppercase/.test(b);
    const ls = b.match(/letter-spacing\s*:\s*([0-9.]+)(em|px|rem)/);
    if (up && ls) {
      const v = parseFloat(ls[1]);
      const em = ls[2] === "em" ? v : ls[2] === "px" ? v / 14 : v * 16 / 14;
      if (em >= 0.05) {
        b = b.replace(/text-transform\s*:\s*uppercase/, "text-transform: none").replace(/letter-spacing\s*:\s*[0-9.]+(em|px|rem)/, "letter-spacing: 0");
        bump("upper", base);
      }
    }

    // 4) negative tracking on small text
    const fsz = b.match(/(^|[;\s])font-size\s*:\s*([0-9.]+)(px|rem)/);
    if (fsz && toPx(parseFloat(fsz[2]), fsz[3]) < 20) {
      const nb = b.replace(/letter-spacing\s*:\s*-[0-9.]+(em|px|rem)/, () => { bump("neg", base); return "letter-spacing: 0"; });
      b = nb;
    }

    // 5) spacing on the 4px grid (padding and gaps only, plain px/rem values)
    if (!keepSpace) {
      b = b.replace(/(^|[;\s])((?:padding|row-gap|column-gap|gap)(?:-(?:top|bottom|left|right|inline|block)(?:-(?:start|end))?)?)\s*:\s*([^;]+?)(\s*!important)?\s*(?=;|$)/g, (m, pre, prop, val, imp) => {
        if (/[()]|var|auto|inherit|%|em\b(?!.*rem)|vw|vh|ch/.test(val) && !/^[\d.\s]+(px|rem)(\s+[\d.]+(px|rem))*$/.test(val.trim())) return m;
        const toks = val.trim().split(/\s+/);
        if (!toks.every((t) => /^-?[0-9.]+(px|rem)?$/.test(t))) return m;
        let changed = false;
        const out = toks.map((t) => {
          const mm = t.match(/^(-?[0-9.]+)(px|rem)?$/);
          if (!mm || !mm[2]) return t;
          const px = toPx(parseFloat(mm[1]), mm[2]);
          if (px < 0) return t;
          const to = snapSpace(px);
          if (Math.abs(to - px) < 0.01) return t;
          changed = true;
          return fmt(to, mm[2]);
        });
        if (!changed) return m;
        bump("space", base);
        return `${pre}${prop}: ${out.join(" ")}${imp ?? ""}`;
      });
    }
    return `${sel}{${b}}`;
  });

  if (WRITE && s !== raw.replace(/\r\n/g, "\n")) fs.writeFileSync(f, crlf ? s.replace(/\n/g, "\r\n") : s);
}
console.log(files.length, "files", JSON.stringify(stats));
if (process.argv.includes("--by-file")) console.log(JSON.stringify(log));
