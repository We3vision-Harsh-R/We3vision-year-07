import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

// Logins that were signed out. The login cookie is a signed token that stays valid until its date, so "Sign out" also writes its fingerprint
// here: a copy of that cookie (stolen, or left in another browser) stops working too. Old entries are removed when a new one is added.
const KEY = "revokedSessions";
type Stored = Record<string, number>;

export const tokenPrint = (token: string) => createHash("sha256").update(token).digest("base64url");

export async function readRevoked(): Promise<Stored> {
  const row = await db.setting.findUnique({ where: { key: KEY } });
  return (row?.value as Stored | null) ?? {};
}

export async function revokeSession(token: string, lifeMs: number) {
  const now = Date.now();
  const kept = Object.fromEntries(Object.entries(await readRevoked()).filter(([, until]) => until > now));
  kept[tokenPrint(token)] = now + lifeMs;
  const json = kept as unknown as Prisma.InputJsonValue;
  await db.setting.upsert({ where: { key: KEY }, create: { key: KEY, value: json }, update: { value: json } });
}
