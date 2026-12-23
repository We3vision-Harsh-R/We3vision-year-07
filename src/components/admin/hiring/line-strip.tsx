"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

// One line of tags that glides sideways (mouse wheel, touchpad or Tab). The edge with more behind it is softly blurred (styles/admin-shell.css, hdk-line-).
export function LineStrip({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: false });

  const measure = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const l = el.scrollLeft > 4;
    const r = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdge((e) => (e.l === l && e.r === r ? e : { l, r }));
  }, []);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    // an up-and-down wheel glides the line; at either end it scrolls the page as usual
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = el.scrollWidth - el.clientWidth;
      if ((e.deltaY < 0 && el.scrollLeft <= 0) || (e.deltaY > 0 && el.scrollLeft >= max - 1)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener("wheel", wheel);
    };
  }, [measure]);

  return (
    <div className={`hdk-line-wrap ${className}`} data-l={edge.l} data-r={edge.r}>
      <div ref={row} className="hdk-line-row" role="group" aria-label={label} onScroll={measure}>
        {children}
      </div>
    </div>
  );
}
