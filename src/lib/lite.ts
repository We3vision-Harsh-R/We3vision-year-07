// LIGHT MODE (one switch for weak laptops): <html data-lite="1"> turns off the expensive effects (backdrop blur, text glow, endless background loops,
// custom cursor, smooth-scroll lib); the CSS is the `lt-` block at the end of globals.css. Same design otherwise.
// Set BEFORE the first paint by LITE_BOOT (low CPU cores / memory, data saver, reduced motion) or later when frames are measured to be slow.
// Owner override: localStorage "we3.lite" = "1" (always light) or "0" (never light). A measured slow device is remembered for the tab session only.
export const LITE_BOOT = `(function(){try{var n=navigator,c=n.connection||{},s=localStorage.getItem("we3.lite")||sessionStorage.getItem("we3.lite");if(s==="1"||(s!=="0"&&((n.hardwareConcurrency||8)<=4||(n.deviceMemory||8)<=4||c.saveData||matchMedia("(prefers-reduced-motion: reduce)").matches)))document.documentElement.dataset.lite="1"}catch(e){}})();`;

export const isLite = () => typeof document !== "undefined" && document.documentElement.dataset.lite === "1";

/** After 4 s of calm, times 60 frames; median frame over 40 ms (< 25 fps) = a weak device: switch light mode on and call `onLite`. Returns a cancel function. */
export function sniffSlow(onLite: () => void) {
  if (isLite()) return () => {};
  let raf = 0;
  let last = 0;
  const dts: number[] = [];
  const frame = (now: number) => {
    const dt = now - last;
    if (last && dt < 500) dts.push(dt); // a hidden tab leaves a huge gap: ignore it
    last = now;
    if (dts.length < 60) return void (raf = requestAnimationFrame(frame));
    if (dts.sort((a, b) => a - b)[30] > 40) {
      document.documentElement.dataset.lite = "1";
      try {
        sessionStorage.setItem("we3.lite", "1");
      } catch {}
      onLite();
    }
  };
  const t = window.setTimeout(() => (raf = requestAnimationFrame(frame)), 4000);
  return () => {
    clearTimeout(t);
    cancelAnimationFrame(raf);
  };
}

/**
 * Lag while the visitor USES the page (owner, 2026-12-22: the cursor lagged in the open menu and in many other places with glass and moving things behind).
 * sniffSlow only looks at a calm page, so it cannot see this. Here the frames are timed only while the mouse moves or the page scrolls (after the first 6 s,
 * when the page is still loading); once 90 such frames are in and the median is over 28 ms (under about 35 fps) the same light mode is switched on:
 * no backdrop blur, no text glow, and the browser's own cursor, which never lags. A fast laptop never reaches it, so its design stays the full one.
 * The owner's choice we3.lite = "0" (never light) is kept. Returns a cancel function.
 */
export function sniffBusyLag(onLite: () => void) {
  if (isLite()) return () => {};
  try {
    if (localStorage.getItem("we3.lite") === "0") return () => {};
  } catch {}
  const start = performance.now();
  let busyUntil = 0;
  let last = 0;
  let raf = 0;
  const dts: number[] = [];
  const touch = () => {
    const now = performance.now();
    if (now - start < 6000) return;
    busyUntil = now + 120;
    if (!raf) raf = requestAnimationFrame(frame);
  };
  function frame(now: number) {
    raf = 0;
    const dt = last ? now - last : 0;
    last = now;
    if (dt > 0 && dt < 250) dts.push(dt); // a gap of a hidden tab or an idle page is not a lag
    if (dts.length >= 90) {
      dts.sort((a, b) => a - b);
      if (dts[45] > 28) {
        document.documentElement.dataset.lite = "1";
        try {
          sessionStorage.setItem("we3.lite", "1");
        } catch {}
        stop();
        onLite();
        return;
      }
      dts.length = 0; // fast enough: look again with fresh frames, so a later heavy section is still noticed
    }
    if (now < busyUntil) raf = requestAnimationFrame(frame);
    else last = 0; // idle: the next burst starts a new measurement
  }
  const stop = () => {
    window.removeEventListener("pointermove", touch);
    window.removeEventListener("scroll", touch);
    window.removeEventListener("wheel", touch);
    cancelAnimationFrame(raf);
  };
  window.addEventListener("pointermove", touch, { passive: true });
  window.addEventListener("scroll", touch, { passive: true });
  window.addEventListener("wheel", touch, { passive: true });
  return stop;
}

/** a hidden tab: html[data-hid="1"] pauses every CSS animation (globals.css `lt-`) */
export function watchHidden() {
  const set = () => (document.documentElement.dataset.hid = document.hidden ? "1" : "0");
  document.addEventListener("visibilitychange", set);
  return () => document.removeEventListener("visibilitychange", set);
}
