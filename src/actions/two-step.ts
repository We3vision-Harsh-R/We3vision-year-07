"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { alertLater } from "@/lib/alerts";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { otpauthUri } from "@/lib/totp";
import { confirmTwoStep, removeTwoStep, startTwoStep } from "@/lib/two-step";

const SLOW = "Too many tries. Please wait a few minutes.";

/** A new key for the authenticator app (only the signed-in admin's own; their password is asked, so an open laptop is not enough). */
export async function beginTwoStep(password: string): Promise<{ ok: true; secret: string; uri: string } | { ok: false; error: string }> {
  const me = await requireAdmin();
  if (!rateLimit(`two-step:${me.id}`, 10, 10 * 60_000)) return { ok: false, error: SLOW };
  if (!(await passwordIsRight(me.id, password))) return { ok: false, error: "The password is not correct." };
  const secret = await startTwoStep(me.id);
  return { ok: true, secret, uri: otpauthUri(secret, me.email) };
}

export async function finishTwoStep(code: string): Promise<{ ok: true; codes: string[] } | { ok: false; error: string }> {
  const me = await requireAdmin();
  if (!rateLimit(`two-step:${me.id}`, 10, 10 * 60_000)) return { ok: false, error: SLOW };
  const codes = await confirmTwoStep(me.id, String(code));
  if (!codes) return { ok: false, error: "That code is not correct. Check the time of your phone and try the newest code." };
  alertLater({ level: "info", kind: "admin", title: `Two-step login turned on: ${me.email}`, notify: true });
  revalidatePath("/admin/security");
  return { ok: true, codes };
}

export async function turnOffTwoStep(password: string): Promise<{ ok: boolean; error?: string }> {
  const me = await requireAdmin();
  if (!rateLimit(`two-step:${me.id}`, 10, 10 * 60_000)) return { ok: false, error: SLOW };
  if (!(await passwordIsRight(me.id, password))) return { ok: false, error: "The password is not correct." };
  await removeTwoStep(me.id);
  alertLater({ level: "warning", kind: "admin", title: `Two-step login turned off: ${me.email}`, notify: true });
  revalidatePath("/admin/security");
  return { ok: true };
}

/** A master admin helps a colleague who lost the phone and the backup codes. */
export async function resetTwoStepOf(userId: string): Promise<void> {
  const me = await requireSuperAdmin();
  const user = await db.adminUser.findUnique({ where: { id: String(userId) }, select: { email: true } });
  if (!user) return;
  await removeTwoStep(String(userId));
  alertLater({ level: "warning", kind: "admin", title: `Two-step login reset: ${user.email}`, detail: `By ${me.email}`, notify: true });
  revalidatePath("/admin/security");
}

async function passwordIsRight(userId: string, password: unknown) {
  const user = await db.adminUser.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  return Boolean(user) && typeof password === "string" && password.length <= 200 && bcrypt.compare(password, user!.passwordHash);
}
