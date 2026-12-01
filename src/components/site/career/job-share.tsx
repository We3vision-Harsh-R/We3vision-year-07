"use client";

import { useEffect, useRef, useState } from "react";
import "@/styles/job-share.css";

// "Share this job" (owner, 2026-11-30): a Copy button and a Share button on a job page, on the laptop page and on the phone page.
// Both use one ready message: "We3vision is hiring: <role>", the place and the type of the job, how to apply, and the link of the job.
// Share = the phone's own share pop-up (WhatsApp, Instagram, LinkedIn, Messages ...); where the browser has none (a laptop) it opens a small
// list of social sites. The look is in styles/job-share.css (.jbs-*).

export type ShareJob = { title: string; location: string; workType: string; workMode: string; slug: string };

/** the message that people copy and send: it names the role and tells how to apply */
export function jobMessage(job: ShareJob, origin: string) {
  const where = [job.location, job.workType, job.workMode].filter(Boolean).join(" · ");
  return [
    `We3vision is hiring: ${job.title}`,
    where ? `Location and type: ${where}` : "",
    "",
    "How to apply:",
    `1. Open the Careers page of We3vision on your laptop: ${origin}/careers`,
    `2. Choose the position "${job.title}", or open this link directly: ${origin}/careers/${job.slug}`,
    "3. Fill in the application form with your name, location, contact details and the other details asked, then send it.",
    "",
    "Our HR team reads every application and writes back.",
    "Please share this with a friend who may be looking for this role.",
  ]
    .filter((l, i, a) => l !== "" || (i > 0 && a[i - 1] !== ""))
    .join("\n");
}

type Site = { key: string; label: string; href: (text: string, url: string, title: string) => string };
const SITES: Site[] = [
  { key: "wa", label: "WhatsApp", href: (t) => `https://wa.me/?text=${encodeURIComponent(t)}` },
  { key: "li", label: "LinkedIn", href: (_t, u) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}` },
  { key: "fb", label: "Facebook", href: (t, u) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}&quote=${encodeURIComponent(t)}` },
  { key: "x", label: "X", href: (t) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(t)}` },
  { key: "tg", label: "Telegram", href: (t, u) => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
  { key: "mail", label: "Email", href: (t, _u, title) => `mailto:?subject=${encodeURIComponent(`We3vision is hiring: ${title}`)}&body=${encodeURIComponent(t)}` },
];

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea"); // old browsers and plain http
    ta.value = text;
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export function JobShare({ job, compact = false }: { job: ShareJob; compact?: boolean }) {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  const [list, setList] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!list) return;
    const away = (e: Event) => box.current && !box.current.contains(e.target as Node) && setList(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setList(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [list]);

  const text = () => jobMessage(job, window.location.origin);
  const url = () => `${window.location.origin}/careers/${job.slug}`;
  const flash = (s: "copied" | "failed") => {
    setState(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(""), 2600);
  };

  const copy = async () => flash((await copyText(text())) ? "copied" : "failed");
  const share = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: `We3vision is hiring: ${job.title}`, text: text() });
      } catch {
        /* the person closed the pop-up */
      }
      return;
    }
    setList((v) => !v);
  };

  return (
    <div className={compact ? "jbs jbs-compact" : "jbs"} ref={box}>
      <button type="button" className="jbs-btn" onClick={copy} {...(compact ? { "aria-label": "Copy message", title: "Copy message" } : {})}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V6a2 2 0 0 1 2-2h9" />
        </svg>
        {!compact && "Copy message"}
      </button>
      <button type="button" className="jbs-btn jbs-main" onClick={share} aria-expanded={list}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" />
          <path d="M8 10.5H6.5A1.5 1.5 0 0 0 5 12v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5H16" />
        </svg>
        Share this job
      </button>
      <p className="jbs-note" role="status" aria-live="polite">
        {state === "copied" ? "Message copied. Paste it anywhere to share." : state === "failed" ? "Could not copy. Please try again." : ""}
      </p>
      {list && (
        <ul className="jbs-list" aria-label="Share on">
          {SITES.map((s) => (
            <li key={s.key}>
              <a href={s.href(text(), url(), job.title)} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
