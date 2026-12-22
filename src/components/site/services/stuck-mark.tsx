"use client";

import { useEffect } from "react";

/** puts data-stuck on a sticky bar while it is held at its place (`top` px from the top of the screen) */
export function StuckMark({ selector, top }: { selector: string; top: number }) {
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      el.toggleAttribute("data-stuck", el.getBoundingClientRect().top <= top + 1);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [selector, top]);
  return null;
}
