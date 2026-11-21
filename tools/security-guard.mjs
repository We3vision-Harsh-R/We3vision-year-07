#!/usr/bin/env node
// Security guard for NEW code (owner, 2026-11-21: "every new code must be optimized and secure"). Looks only at the lines added since origin/main
// (and the uncommitted ones), so old code never blocks a push. Run: npm run guard. git:push runs it too.
//   ERROR (stops the push): a secret in the code, eval / new Function, child_process in src, a secret in a NEXT_PUBLIC_ variable,
//                           dangerouslySetInnerHTML on something that is not marked "// safe: <why>", a high/critical dependency hole.
//   WARN  (printed):        target="_blank" without rel="noopener", http:// links, document.write, innerHTML =, localStorage of a token.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const sh = (cmd, args) => spawnSync(cmd, args, { encoding: "utf8", shell: process.platform === "win32", maxBuffer: 64 * 1024 * 1024 });
const base = sh("git", ["merge-base", "HEAD", "origin/main"]).stdout.trim() || "HEAD";
const diff = sh("git", ["diff", "-U0", base, "--", "src", "prisma", "next.config.ts", "package.json"]).stdout;

const ERR = [
  [/(sk_live_|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/, "a secret key in the code (use an environment variable)"],
  [/(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["'`][^"'`\s]{12,}["'`]/i, "a hard-coded password / secret / token (use an environment variable)"],
  [/\beval\s*\(|new\s+Function\s*\(/, "eval / new Function runs text as code"],
  [/from\s+["'](node:)?child_process["']|require\(["'](node:)?child_process["']\)/, "child_process in src (running commands from the site)"],
  [/NEXT_PUBLIC_[A-Z0-9_]*(SECRET|PASSWORD|PRIVATE|TOKEN|SERVICE_KEY)/, "a secret named NEXT_PUBLIC_ is sent to every visitor"],
  [/dangerouslySetInnerHTML(?!.*\/\/ safe:)(?!.*\/\* safe:)/, 'dangerouslySetInnerHTML needs a "// safe: <why the text is trusted>" note on the same line'],
];
const WARN = [
  [/target=["']_blank["'](?![^>]*rel=)/, 'target="_blank" without rel="noopener noreferrer"'],
  [/["'`]http:\/\/(?!localhost|127\.0\.0\.1|www\.w3\.org)/, "http:// link (use https://)"],
  [/document\.write\s*\(|\.innerHTML\s*=/, "document.write / innerHTML = (use React)"],
  [/localStorage\.setItem\([^)]*(token|jwt|session|password)/i, "a token in localStorage (use an httpOnly cookie)"],
];

let file = "", line = 0, errors = 0, warns = 0;
for (const l of diff.split("\n")) {
  if (l.startsWith("+++ ")) { file = l.slice(6); continue; }
  const h = l.match(/^@@ -\d+(?:,\d+)? \+(\d+)/);
  if (h) { line = Number(h[1]) - 1; continue; }
  if (!l.startsWith("+") || l.startsWith("+++")) continue;
  line++;
  if (/\.(test|spec)\.[tj]sx?$/.test(file) || file.endsWith("package.json") && !/postinstall/.test(l)) continue;
  const text = l.slice(1);
  for (const [re, msg] of ERR) if (re.test(text)) { errors++; console.log(`ERROR ${file}:${line}  ${msg}`); }
  for (const [re, msg] of WARN) if (re.test(text)) { warns++; console.log(`warn  ${file}:${line}  ${msg}`); }
}
if (/^\+.*"postinstall"/m.test(diff)) { errors++; console.log("ERROR package.json: a new postinstall script runs on every install; ask the owner first"); }

// a high or critical hole in a package the site really ships (needs internet; if it cannot run it only warns).
// tools/security-allow.json lists known holes that cannot be fixed yet, each with its reason; anything not listed there stops the push.
const allow = JSON.parse(readFileSync("tools/security-allow.json", "utf8")).packages ?? {};
const au = sh("npm", ["audit", "--omit=dev", "--audit-level=high", "--json"]);
try {
  const vulns = Object.values(JSON.parse(au.stdout || "{}").vulnerabilities ?? {}).filter((x) => x.severity === "high" || x.severity === "critical");
  const bad = vulns.filter((x) => !(x.name in allow));
  for (const x of vulns.filter((x) => x.name in allow)) console.log(`warn  dependency ${x.name} (${x.severity}) is a known exception: ${allow[x.name]}`);
  if (bad.length) { errors++; console.log(`ERROR dependencies: ${bad.map((x) => x.name + " (" + x.severity + ")").join(", ")}  (run npm audit --omit=dev; update the package)`); }
  else console.log("dependencies: no new high or critical holes");
} catch {
  console.log("warn  npm audit could not run (no internet?), dependencies not checked");
}

console.log(errors ? `\nsecurity guard: ${errors} error(s), ${warns} warning(s): fix before the push` : `\nsecurity guard: clean (${warns} warning(s))`);
process.exit(errors ? 1 : 0);
