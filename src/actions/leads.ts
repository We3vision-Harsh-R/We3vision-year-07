"use server";

import { dropAdminBadges } from "@/lib/admin-cache";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { alertFailure, notifyNewLead } from "@/lib/alerts";
import { requireArea } from "@/lib/auth";
import { db, hasDb } from "@/lib/db";
import { rateLimit, siteLimit } from "@/lib/rate-limit";
import { cleanLeadName, leadPhone, leadProblems } from "@/lib/contact-validation";
import { clientIp } from "@/lib/request";
import { topicHeader } from "@/lib/contact-topics";

export type LeadState = { status: "idle" | "success" | "error"; message?: string };


/** Public contact form. Spam protection: hidden honeypot field + 5 messages per IP per hour. */
export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  if (formData.get("website")) return { status: "success", message: "Thank you! We will contact you soon." }; // bot filled the honeypot

  if (!rateLimit(`lead:${await clientIp()}`, 5, 60 * 60_000) || !siteLimit("lead", 100, 60 * 60_000)) {
    return { status: "error", message: "Too many messages. Please try again later." };
  }
  const str = (k: string, max: number) => (typeof formData.get(k) === "string" ? String(formData.get(k)).slice(0, max) : "");
  const input = { name: str("name", 200), email: str("email", 300).trim(), phone: str("phone", 40), message: str("message", 3000) };
  // the same rules as the form (lib/contact-validation.ts); a form that asks for the phone sends phoneRequired=1
  const problems = leadProblems(input, { phoneRequired: formData.get("phoneRequired") === "1" });
  const first = (["name", "email", "phone", "message"] as const).map((k) => problems[k]).find(Boolean);
  if (first) return { status: "error", message: first };
  const phone = input.phone.trim() ? (() => { const p = leadPhone(input.phone); return p.ok ? p.value : ""; })() : "";
  // the Contact page topics (project / partner / internship and job / industry training): the topic and its extra answers go at the top of the message
  const topic = typeof formData.get("topic") === "string" ? String(formData.get("topic")) : "";
  const header = topicHeader(topic, (k) => formData.getAll(`d_${k}`).filter((x): x is string => typeof x === "string"));
  // the page the visit started on (components/site/tracking.tsx): only a plain path of this site is kept
  const landing = str("landing", 120);
  const from = /^\/[A-Za-z0-9/_-]*$/.test(landing) ? `Landing page: ${landing}` : "";
  const body = [from, input.message.trim()].filter(Boolean).join("\n");
  const message = header ? `${header}

${body.slice(0, 2000 - header.length - 2)}` : body.slice(0, 2000);
  const parsed = { success: true as const, data: { name: cleanLeadName(input.name), email: input.email.toLowerCase(), phone, message } };
  if (!hasDb) return { status: "error", message: "The form is not available right now. Please email us instead." };

  try {
    await db.lead.create({ data: parsed.data });
    dropAdminBadges();
    after(() => notifyNewLead(parsed.data));
    return { status: "success", message: "Thank you! We will contact you soon." };
  } catch (error) {
    console.error("submitLead failed", error);
    const { name, email, phone, message } = parsed.data;
    alertFailure("Saving a contact message", error, "critical", `${name} <${email}> ${phone}\n${message.slice(0, 300)}`);
    return { status: "error", message: "Something went wrong. Please try again or email us." };
  }
}

export async function markLeadRead(formData: FormData) {
  await requireArea("leads");
  // updateMany / deleteMany: a lead that is already gone (a double click, a second tab) is not an error
  await db.lead.updateMany({ where: { id: String(formData.get("id")) }, data: { isRead: true } });
  dropAdminBadges();
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function deleteLead(formData: FormData) {
  await requireArea("leads");
  await db.lead.deleteMany({ where: { id: String(formData.get("id")) } });
  dropAdminBadges();
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}
