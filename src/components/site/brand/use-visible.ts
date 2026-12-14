"use client";

import { useEffect, useState, type RefObject } from "react";

/** True while the element is on screen and the tab is visible. Used to pause self-running timers (nothing to see = no work).
 *  Starts true, so the first paint and the first ticks are exactly as before. */
export function useVisible(ref: RefObject<Element | null>) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = true;
    const sync = () => setOn(seen && document.visibilityState !== "hidden");
    const io = new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; sync(); });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, [ref]);
  return on;
}
