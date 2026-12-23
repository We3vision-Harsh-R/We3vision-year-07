// temporary: opens every admin screen on a phone size, finds overlapping / spilling / broken text, and saves screenshots
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SignJWT } from "jose";
import pg from "pg";
const [out, sizes = "390x844", only = "", full = ""] = process.argv.slice(2);
const base = "http://localhost:1010";
const c = new pg.Client({ connectionString: process.env.DATABASE_URL }); await c.connect();
const u = (await c.query(`select id,"passwordHash" from "AdminUser" where email='admin@we3vision.com'`)).rows[0];
const first = async (t, o = '"createdAt"') => (await c.query(`select id from "${t}" order by ${o} limit 1`)).rows[0]?.id;
const ids = { job: await first("CareerRole"), blog: await first("BlogPost"), project: await first("Project") };
await c.end();
const token = await new SignJWT({ v: createHash("sha256").update(u.passwordHash).digest("base64url").slice(0, 16) }).setProtectedHeader({ alg: "HS256" }).setSubject(u.id).setIssuedAt().setExpirationTime("1d").sign(new TextEncoder().encode(process.env.SESSION_SECRET));
const PAGES = { dash: "", careers: "/careers", interviews: "/careers/interviews", jobs: "/careers/jobs", jobnew: "/careers/jobs/new", jobedit: `/careers/jobs/${ids.job}`, setup: "/careers/setup", leads: "/leads", alerts: "/alerts", projects: "/projects", projnew: "/projects/new", projedit: `/projects/${ids.project}`, blog: "/blog", blognew: "/blog/new", blogedit: `/blog/${ids.blog}`, team: "/team", training: "/industrial-training", subs: "/ai-submissions", sub: "/ai-submissions/subtest000001", subedit: "/ai-submissions/subtest000001/edit", instr: "/ai-instructions", integ: "/ai-integrations", connect: "/connect", guide: "/ai-guide", access: "/access", security: "/security", versions: "/versions", login: "/login" };
const wait1 = "const w=(n)=>new Promise(r=>setTimeout(r,n));const tab=(t)=>[...document.querySelectorAll('.aap-ptabs button')].find(b=>b.textContent===t)?.click();";
const STATES = {
  menu: ["dash", "document.querySelector('.aap-tabs button').click()"],
  app: ["careers", "document.querySelector('.hdk-card').click(); await w(2200)"],
  appint: ["careers", "document.querySelector('.hdk-card').click(); await w(2200); tab('Interview')"],
  appmsg: ["careers", "document.querySelector('.hdk-card').click(); await w(2200); tab('Message')"],
  applog: ["careers", "document.querySelector('.hdk-card').click(); await w(2200); tab('Notes')"],
  filters: ["careers", "document.querySelector('.aap-filterbtn').click()"],
  list: ["careers", "document.querySelector('.aap-filterbtn').click(); await w(300); [...document.querySelectorAll('.hdk-tools button')].find(b=>b.textContent==='List').click()"],
  picked: ["careers", "document.querySelector('.hdk-col[data-mon=true] .hdk-card input[type=checkbox]').click()"],
  blogpic: ["blogedit", "tab('Picture')"],
  blogprev: ["blogedit", "tab('Preview')"],
  subfields: ["sub", "tab('Fields')"],
};
const AUDIT = readFileSync(new URL("./probe.js", import.meta.url), "utf8");
const all = only ? only.split(",") : [...Object.keys(PAGES), ...Object.keys(STATES)];
let port = 9350 + Math.floor(Math.random() * 300);
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "w3m-"))}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
let wsUrl = "";
for (let i = 0; i < 80 && !wsUrl; i++) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl ?? ""; } catch {} if (!wsUrl) await new Promise((r) => setTimeout(r, 400)); }
const ws = new WebSocket(wsUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const wait = new Map(); let errors = [];
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) wait.get(m.id)?.(m); else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 2500)); else if (m.method === "Page.javascriptDialogOpening") send("Page.handleJavaScriptDialog", { accept: false }); };
let hyd = ""; const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send("Runtime.enable"); await send("Page.enable"); await send("Network.enable");
for (const size of sizes.split(",")) {
  const [w, h] = size.split("x").map(Number), mobile = w < 900, dir = join(out, size);
  mkdirSync(dir, { recursive: true });
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
  await send("Emulation.setTouchEmulationEnabled", { enabled: mobile });
  for (const name of all) {
    errors = [];
    const [page, action] = STATES[name] ?? [name, ""];
    if (page === "login") await send("Network.clearBrowserCookies"); else await send("Network.setCookie", { name: "w3_session", value: token, url: base });
    await send("Page.navigate", { url: base + "/admin" + PAGES[page] });
    for (let i = 0; i < 120; i++) { await new Promise((r) => setTimeout(r, 400)); if (await ev("document.readyState==='complete' && !!document.querySelector('h1') && !document.querySelector('.animate-pulse')")) break; }
    await new Promise((r) => setTimeout(r, 1100));
    if (action) { await ev(`(async()=>{${wait1}${action}})()`); await new Promise((r) => setTimeout(r, 900)); }
    const found = (await ev(AUDIT)) ?? ["probe failed"];
    const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 60, captureBeyondViewport: Boolean(full) });
    writeFileSync(join(dir, name + ".jpg"), Buffer.from(shot.result.data, "base64"));
    if (found.length || errors.length) console.log(`## ${size} ${name}` + (errors.length ? " ERR " + errors[0] : "") + "\n  " + found.join("\n  "));
  }
}
console.log("done"); ws.close(); chrome.kill(); process.exit(0);
