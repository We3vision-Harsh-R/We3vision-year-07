"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

// The row of columns of the hiring board. It scrolls sideways when the columns do not all fit, softly blurs the left / right edge that still has
// something behind it, and shows a round arrow there (one click = one column). How many columns fit is decided by the CSS (styles/admin-shell.css, hdk-).
export function BoardStrip({ children }: { children: ReactNode }) {
  const strip = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: false });

  const measure = useCallback(() => {
    const el = strip.current;
    if (!el) return;
    const l = el.scrollLeft > 4;
    const r = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdge((e) => (e.l === l && e.r === r ? e : { l, r }));
  }, []);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const c of Array.from(el.children)) ro.observe(c);
    return () => ro.disconnect();
  }, [measure]);

  const go = (dir: 1 | -1) => {
    const el = strip.current;
    const col = el?.firstElementChild as HTMLElement | null;
    if (!el || !col) return;
    el.scrollBy({ left: dir * (col.offsetWidth + 16), behavior: "smooth" });
  };

  return (
    <div className="hdk-board" data-l={edge.l} data-r={edge.r}>
      <div ref={strip} className="hdk-strip" onScroll={measure}>
        {children}
      </div>
      <button type="button" className="hdk-nav hdk-nav-l" aria-label="Show the columns on the left" tabIndex={edge.l ? 0 : -1} onClick={() => go(-1)}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </button>
      <button type="button" className="hdk-nav hdk-nav-r" aria-label="Show the columns on the right" tabIndex={edge.r ? 0 : -1} onClick={() => go(1)}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
    </div>
  );
}
