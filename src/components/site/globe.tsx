"use client";

import { useEffect, useRef, useState } from "react";

type Place = { lat: number; lng: number };

/** The place that is lit now (an index among the countries, -1 = none): the lines go out from the head office to all of them (see ReachPlaces). */
export const REACH_EVENT = "we3-reach-active";

const DEG = Math.PI / 180;
const wrap180 = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
/** the angle the globe has to be turned to (phi) to show a longitude in the middle */
const phiOf = (lng: number) => 1.5 * Math.PI - lng * DEG;

const DRAW = 380; // ms between the lines when they go out from the head office, one after the other, at the start
const WAVE = 520; // ms between the countries that light up one after the other (a wave that goes round all of them, again and again)
const SPIN = 0.16; // how fast the globe turns (radians per second)

/**
 * Dotted rotating earth (WebGL, ~5 KB library). The first place is the head office: at the start the lines go out from it to every other
 * place, one after the other, and then they all stay on the globe while it turns slowly, so that you can see that the work goes all over the
 * world. The countries light up one after the other (a wave) in step with the names next to the globe. Visitors who prefer less motion get
 * the globe standing still with all the lines on it.
 */
export function Globe({ places, label, focus }: { places: Place[]; label: string; focus?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // a place chosen from outside (the scroll of the reach section, a tap on a name): 0 = head office, 1.. = the countries; undefined = the globe goes round by itself
  const focusRef = useRef<number | undefined>(focus);
  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);
  const [box, setBox] = useState(0); // the width of the globe on the screen (in steps of 40 px), so that it is drawn again when the window changes size

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let timer = 0;
    const measure = () => setBox(Math.round(canvas.offsetWidth / 40) * 40);
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 200);
    });
    ro.observe(canvas);
    measure();
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (box === 0) return;
    const canvas = canvasRef.current;
    if (!canvas || places.length === 0) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 1024 ? 1.25 : 2); // a phone draws fewer pixels: a smooth spin matters more than the last sharpness
    const size = Math.max(canvas.offsetWidth, 200) * dpr;
    const violet: [number, number, number] = [0.83, 0.53, 1];
    const gold: [number, number, number] = [1, 0.86, 0.6];
    const origin = places[0];
    const dest = places.slice(1);
    const arcOf = (p: Place) => ({ from: [origin.lat, origin.lng] as [number, number], to: [p.lat, p.lng] as [number, number] });
    const markersAt = (pulse: number[]) =>
      places.map((p, i) => ({
        location: [p.lat, p.lng] as [number, number],
        size: i === 0 ? 0.1 : 0.06 + 0.08 * (pulse[i - 1] ?? 0),
        color: i === 0 ? gold : violet,
      }));

    // the library (cobe, ~5 KB gzip) is fetched, and the WebGL globe made (its context and the 16000-point map cost the main thread ~100 ms), only when
    // the globe comes near the screen, not while the page loads. The timeline (lines going out, the wave) is counted from when the card was mounted, as
    // it always was, so the globe looks exactly as if it had been running all the time (it never turned while it was off the screen anyway).
    const mountedAt = performance.now();
    const start = (createGlobe: typeof import("cobe").default): (() => void) | undefined => {
    let phi = phiOf(origin.lng);
    let theta = 0.3;
    let globe: ReturnType<typeof createGlobe>;
    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width: size,
        height: size,
        phi,
        theta,
        dark: 1,
        diffuse: 1.3,
        mapSamples: 16000,
        mapBrightness: 5,
        baseColor: [0.32, 0.14, 0.46],
        markerColor: violet,
        glowColor: [0.5, 0.18, 0.75],
        markers: markersAt([]),
        arcs: reduceMotion ? dest.map(arcOf) : [],
        arcColor: violet,
        arcWidth: 0.5,
        arcHeight: 0.25,
      });
    } catch {
      return; // WebGL not available: the card still reads fine without the globe
    }
    if (reduceMotion || dest.length === 0) {
      globe.update({ phi: phiOf(origin.lng + (dest[0] ? wrap180(dest[0].lng - origin.lng) / 2 : 0)), theta: 0.3 });
      return () => globe.destroy();
    }

    let frame = 0;
    let visible = true;
    let last = performance.now();
    const start = mountedAt;
    let shown = 0; // how many lines are on the globe
    let waveAt = -1; // the country lit now
    const pulse: number[] = dest.map(() => 0);
    const announce = (i: number) => window.dispatchEvent(new CustomEvent(REACH_EVENT, { detail: i }));
    // the globe starts turned to the head office, a little towards the countries on the west side of it (so that many lines are in view)
    phi = phiOf(origin.lng);

    const tick = (now: number) => {
      if (!visible) {
        frame = 0; // off the screen: the loop stops (it starts again, from now, when the globe comes back into view)
        return;
      }
      frame = requestAnimationFrame(tick);
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      const t = now - start;
      const f = focusRef.current;
      const fp = f === undefined || f < 0 ? undefined : places[Math.min(places.length - 1, f)];
      if (fp) {
        // chosen from outside: turn to that place and keep it lit
        phi += wrap180((phiOf(fp.lng) - phi) / DEG) * DEG * (1 - Math.exp(-dt * 3.2));
        theta += (0.3 + fp.lat * 0.006 - theta) * (1 - Math.exp(-dt * 3));
      } else {
        phi += SPIN * dt;
        theta += (0.3 - theta) * (1 - Math.exp(-dt * 2));
      }
      const update: Parameters<typeof globe.update>[0] = { phi, theta };
      // the lines go out from the head office one after the other, then they all stay
      const want = Math.min(dest.length, Math.floor(t / DRAW) + 1);
      if (want !== shown) {
        shown = want;
        update.arcs = dest.slice(0, shown).map(arcOf);
      }
      // a wave of light goes round the countries (when all the lines are out)
      let changed = false;
      if (fp && shown === dest.length) {
        const k = (f as number) - 1;
        if (k >= 0 && k !== waveAt) {
          waveAt = k;
          announce(k);
        }
        if (k < 0 && waveAt !== -1) {
          waveAt = -1;
          announce(-1);
        }
        for (let i = 0; i < pulse.length; i++) pulse[i] = i === k ? 1 : Math.max(0, pulse[i] - dt * 2);
        update.markers = markersAt(pulse);
      } else if (shown === dest.length) {
        const k = Math.floor((t - dest.length * DRAW) / WAVE) % dest.length;
        if (k >= 0 && k !== waveAt) {
          waveAt = k;
          pulse[k] = 1;
          announce(k);
          changed = true;
        }
      }
      for (let i = 0; i < pulse.length; i++) {
        if (pulse[i] > 0) {
          pulse[i] = Math.max(0, pulse[i] - dt * 1.4);
          changed = true;
        }
      }
      if (changed) update.markers = markersAt(pulse);
      globe.update(update);
    };
    frame = requestAnimationFrame(tick);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      globe.destroy();
    };
    };
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void import("cobe").then(({ default: createGlobe }) => {
          if (!cancelled) cleanup = start(createGlobe);
        });
      },
      { rootMargin: "500px 0px" },
    );
    near.observe(canvas);
    return () => {
      cancelled = true;
      near.disconnect();
      cleanup?.();
    };
  }, [places, box]);

  return <canvas ref={canvasRef} role="img" aria-label={label} className="aspect-square w-full max-w-[min(100%,72vh,780px)]" />;
}
