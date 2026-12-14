import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { matchTotp, newTotpSecret } from "@/lib/totp";

// Two-step login of the admin panel (each admin turns it on for themselves, Admin > Account security). One row per admin in the table Setting.
// The secret of the authenticator app is encrypted with a key made from SESSION_SECRET, so a copy of the database alone gives no codes;
// the backup codes are only kept as hashes (they also work if SESSION_SECRET is changed one day).
const key = (userId: string) => `twoStep:${userId}`;
type Stored = { secret?: string; pending?: string; codes?: string[]; last?: number; on?: string };

const cipherKey = () => createHash("sha256").update(`two-step:${process.env.SESSION_SECRET ?? ""}`).digest();
const hashCode = (code: string) => createHash("sha256").update(code).digest("hex");
const plain = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");

function seal(text: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", cipherKey(), iv);
  const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), body].map((b) => b.toString("base64url")).join(".");
}
function open(sealed: string | undefined): string | null {
  if (!sealed) return null;
  try {
    const [iv, tag, body] = sealed.split(".").map((s) => Buffer.from(s, "base64url"));
    const d = createDecipheriv("aes-256-gcm", cipherKey(), iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(body), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

async function read(userId: string): Promise<Stored> {
  const row = await db.setting.findUnique({ where: { key: key(userId) } });
  return (row?.value as Stored | null) ?? {};
}
async function write(userId: string, value: Stored) {
  const json = value as unknown as Prisma.InputJsonValue;
  await db.setting.upsert({ where: { key: key(userId) }, create: { key: key(userId), value: json }, update: { value: json } });
}

export async function twoStepStatus(userId: string) {
  const s = await read(userId);
  return { on: Boolean(s.secret), since: s.on ?? "", codesLeft: s.codes?.length ?? 0 };
}

/** A new secret to type into the authenticator app; nothing changes at login until confirmTwoStep accepts a code of it. */
export async function startTwoStep(userId: string): Promise<string> {
  const secret = newTotpSecret();
  await write(userId, { ...(await read(userId)), pending: seal(secret) });
  return secret;
}

/** The first code of the app turns it on. Returns 8 backup codes (shown once), or null for a wrong code. */
export async function confirmTwoStep(userId: string, code: string): Promise<string[] | null> {
  const secret = open((await read(userId)).pending);
  const step = secret ? matchTotp(secret, plain(code)) : null;
  if (!secret || step === null) return null;
  const codes = Array.from({ length: 8 }, () => randomBytes(5).toString("hex").toUpperCase());
  await write(userId, { secret: seal(secret), codes: codes.map(hashCode), last: step, on: new Date().toISOString().slice(0, 10) });
  return codes;
}

/** At login: the 6 digits of the app, or one backup code (each works once). */
export async function checkTwoStep(userId: string, code: string): Promise<boolean> {
  const s = await read(userId);
  const c = plain(code);
  const secret = open(s.secret);
  const step = secret ? matchTotp(secret, c, s.last ?? 0) : null;
  if (step !== null) {
    await write(userId, { ...s, last: step });
    return true;
  }
  const hash = hashCode(c);
  if (!s.codes?.includes(hash)) return false;
  await write(userId, { ...s, codes: s.codes.filter((x) => x !== hash) });
  return true;
}

export async function removeTwoStep(userId: string) {
  await db.setting.deleteMany({ where: { key: key(userId) } });
}
