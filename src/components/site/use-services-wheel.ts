"use client";

import { useEffect, useRef } from "react";

/** on /services below 1024px the round service list opens by itself; leaving the page closes it */
export function useServicesWheel(pathname: string, open: () => void, close: () => void) {
  const run = useRef({ open, close });
  useEffect(() => {
    run.current = { open, close };
  });
  useEffect(() => {
    if (pathname !== "/services" || !window.matchMedia("(max-width: 1023.98px)").matches) return;
    const id = requestAnimationFrame(() => run.current.open());
    return () => {
      cancelAnimationFrame(id);
      run.current.close();
    };
  }, [pathname]);
}
