"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/track";

// 1. Every enquiry form says which page the visit started on. The path is kept in memory only (no cookie, nothing stored on the device).
// 2. With NEXT_PUBLIC_GA_ID set: a consent question first, and Google Analytics is loaded only after "Accept".
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
const KEY = "we3-analytics";
let landing = "";

function loadGa() {
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void };
  if (w.gtag) return;
  w.dataLayer = w.dataLayer ?? [];
  w.gtag = function () {
    // eslint-disable-next-line prefer-rest-params -- gtag.js reads the arguments object itself
    w.dataLayer!.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID);
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(tag);
}

export function Tracking() {
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    landing = landing || location.pathname;
    // runs before React builds the FormData of the form
    const onSubmit = (e: Event) => {
      const form = e.target as HTMLFormElement;
      if (!form.querySelector?.('input[name="website"]')) return; // only the enquiry forms (they carry the honeypot)
      let field = form.querySelector<HTMLInputElement>('input[name="landing"]');
      if (!field) {
        field = Object.assign(document.createElement("input"), { type: "hidden", name: "landing" });
        form.appendChild(field);
      }
      field.value = landing;
    };
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element).closest?.("a[href]")?.getAttribute("href") ?? "";
      if (href.startsWith("mailto:")) track("contact_email");
      else if (href.startsWith("tel:")) track("contact_phone");
      else if (href.startsWith("https://wa.me/")) track("contact_whatsapp");
    };
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  useEffect(() => {
    if (!GA_ID) return;
    let choice: string | null = null;
    try {
      choice = localStorage.getItem(KEY);
    } catch {}
    if (choice === "yes") loadGa();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the saved answer exists only in the browser
    else if (choice !== "no") setAsk(true);
  }, []);

  if (!ask) return null;
  const answer = (yes: boolean) => {
    try {
      localStorage.setItem(KEY, yes ? "yes" : "no");
    } catch {}
    setAsk(false);
    if (yes) loadGa();
  };
  return (
    <div className="gac-box" role="dialog" aria-label="Analytics cookies">
      <p className="gac-text">
        May we use Google Analytics cookies to count visits? <a href="/privacy-policy">Privacy Policy</a>
      </p>
      <div className="gac-row">
        <button type="button" className="gac-btn" onClick={() => answer(false)}>Decline</button>
        <button type="button" className="gac-btn gac-yes" onClick={() => answer(true)}>Accept</button>
      </div>
    </div>
  );
}
