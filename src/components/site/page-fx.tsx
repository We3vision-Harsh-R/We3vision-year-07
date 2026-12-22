"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// The change from one page to another (owner, 2026-11-27): when a link to another page is tapped, the page behind softens (blur + a light dim, ease in-out);
// when the new page is there, the blur clears the same way. One fixed layer with `backdrop-filter`, so the pages themselves are never filtered (a filter on
// the page would break the fixed layers inside it). Looks: .pgx in globals.css. Reduced motion: no effect.
//
// Opening the page for sure (owner, 2026-12-22): the blur used to clear after 5 s even when the page had not opened yet (a slow server or a heavy page), so the
// screen went sharp and the old page stayed, then the new one jumped in later. Now the blur stays until the new page is really there. If the in-page change has not
// finished after STALL_MS, the link is opened as a normal page load, so the visitor always lands on the page that was tapped. CAP_MS is only a last safety.
const STALL_MS = 8000;
const CAP_MS = 20000;

export function PageFx() {
  const path = usePathname();
  const [on, setOn] = useState(false);
  const last = useRef(path);
  const stall = useRef(0);
  const cap = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stop = () => {
      window.clearTimeout(stall.current);
      window.clearTimeout(cap.current);
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      let u: URL;
      try {
        u = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (u.origin !== window.location.origin || u.pathname === window.location.pathname) return;
      const from = window.location.pathname;
      setOn(true);
      stop();
      stall.current = window.setTimeout(() => {
        // still on the old page: the in-page change did not finish, so open the tapped link as a normal page load
        if (window.location.pathname === from) window.location.assign(u.href);
      }, STALL_MS);
      cap.current = window.setTimeout(() => setOn(false), CAP_MS); // a page that never opens must not stay blurred
    };
    const onShow = () => setOn(false); // back/forward from the browser cache must not show an old blur
    document.addEventListener("click", onClick, true);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pageshow", onShow);
      stop();
    };
  }, []);

  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    window.clearTimeout(stall.current); // the new page is there: no page load is needed any more
    window.clearTimeout(cap.current);
    const id = window.setTimeout(() => setOn(false), 140); // the new page has its first paint, then the blur clears
    return () => window.clearTimeout(id);
  }, [path]);

  return <div className="pgx" data-on={on} aria-hidden />;
}
