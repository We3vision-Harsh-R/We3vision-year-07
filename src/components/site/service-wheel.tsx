"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { SERVICE_GROUPS } from "../../lib/site-menu";
import { SmartLink } from "./smart-link";

// The service wheel of phone + tablet (owner 2026-10-29, after a picker of a phone app): every service on an arc at the right edge. It does not use the
// browser's scroll: a finger drag (up / down only, sideways does nothing), the mouse wheel and the arrow keys move one number, `pos` (which row is in the
// middle); a flick glides on like a phone list and stops on a row. One animation loop places every row on the arc and writes only transform and
// opacity (no blur, no mask, no layout for the far rows), so it stays smooth on a phone. The row in the middle is lit
// continuously (the nearer to the middle, the more lit), so nothing jumps. Tap the lit row (or the button) to open it, tap another row to bring it to the
// middle. The group buttons at the top jump to a group. It opens from the Services tab. Looks: styles/nav-bar.css (sw-).
const ITEM = 46; // px, the height of one row (the same number is in the CSS)
const R = 420; // px, the radius of the arc
const STIFF = 170; // spring: critically damped (26 * 26 = 4 * 170)
const DAMP = 26;
const TAU = 0.325; // s, how long a flick glides (the decay of a phone list)

const GLYPH: Record<string, string> = {
  Development: "M9 8 5 12l4 4M15 8l4 4-4 4M13 6l-2 12",
  Creatives: "M4 20l4-1 11-11-3-3L5 16zM14 7l3 3",
  "E-commerce": "M4 5h2l2 10h9l2-7H7M10 19.5h.01M17 19.5h.01",
  Branding: "M12 4l2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.4-.7z",
  Marketing: "M4 13v-2l12-5v12L4 13zM8 14l1 5h3l-1-4.5M19 9.5v5",
};

type Row = { label: string; href: string; group: string };
type Mode = "idle" | "drag" | "spring" | "glide" | "free";

// one row; re-drawn only when it becomes (or stops being) the middle one
const WheelRow = memo(function WheelRow({ r, i, on, setEl, pick }: { r: Row; i: number; on: boolean; setEl: (i: number, el: HTMLLIElement | null) => void; pick: (i: number, e: React.MouseEvent) => void }) {
  return (
    <li ref={(el) => setEl(i, el)} className="sw-li" data-on={on}>
      <SmartLink href={r.href} draggable={false} tabIndex={on ? 0 : -1} onClick={(e) => pick(i, e)}>
        <span className="sw-t">{r.label}</span>
        <span className="sw-ic">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d={GLYPH[r.group]} />
          </svg>
        </span>
      </SmartLink>
    </li>
  );
});

export function ServiceWheel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const rows = useMemo<Row[]>(() => {
    const seen = new Set<string>();
    return SERVICE_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label }))).filter((r) => !seen.has(r.href) && !!seen.add(r.href));
  }, []);
  const groups = useMemo(() => SERVICE_GROUPS.map((g) => ({ label: g.label, start: rows.findIndex((r) => r.group === g.label), n: rows.filter((r) => r.group === g.label).length })), [rows]);
  const path = usePathname();
  const [sel, setSel] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLLIElement | null)[]>([]);
  const s = useRef({ pos: 0, vel: 0, target: 0, tau: TAU, mode: "idle" as Mode, raf: 0, last: 0, shown: -1, openedAt: 0, down: false, moved: 0, lastY: 0, half: 0, wheel: 0, open });
  const trail = useRef<{ t: number; y: number }[]>([]); // the finger in the last 100ms: its speed at the moment it lifts
  const drawn = useRef<{ t: string; o: string; h: string }[]>([]); // what each row shows now, so nothing is written twice
  const last = rows.length - 1;
  const clamp = (v: number, a = 0, b = last) => Math.min(b, Math.max(a, v));

  const render = (now: number) => {
    const st = s.current;
    for (let i = 0; i < rows.length; i++) {
      const li = els.current[i];
      if (!li) continue;
      const d = (i - st.pos) * ITEM;
      const ad = Math.abs(d);
      const a = Math.min(ad, R - 1);
      // entrance: the rows slide in along the arc from the right, the ones nearest the middle first
      const p = Math.min(1, Math.max(0, (now - st.openedAt - Math.abs(i - st.pos) * 38) / 640));
      const e = 1 - (1 - p) * (1 - p) * (1 - p);
      // the top and the bottom of the list melt away (computed here: a mask over moving rows costs a phone a lot)
      const edge = st.half ? Math.min(1, Math.max(0, (st.half - ad) / (st.half * 0.4))) : 1;
      const o = (Math.max(0.42, 1 - ad / (ITEM * 8.5)) * e * edge).toFixed(3);
      const was = (drawn.current[i] ??= { t: "", o: "", h: "" });
      if (o !== was.o) {
        li.style.opacity = was.o = o;
        li.style.visibility = o === "0.000" ? "hidden" : "";
      }
      if (o === "0.000") continue; // out of sight: nothing else to do for it
      // the far rows lean to the right a little (at most 36px), so no icon leaves the screen
      const t = `translate3d(${(Math.min(36, (R - Math.sqrt(R * R - a * a)) * 0.4) + (1 - e) * 90).toFixed(1)}px,${d.toFixed(1)}px,0) scale(${Math.max(0.88, 1 - ad / 1500).toFixed(3)})`;
      if (t !== was.t) li.style.transform = was.t = t;
      const h = (Math.round(Math.max(0, 1 - ad / ITEM) * 50) / 50).toString(); // only the rows next to the middle change
      if (h !== was.h) li.style.setProperty("--h", (was.h = h));
    }
    const near = Math.round(clamp(st.pos));
    if (near !== st.shown) {
      st.shown = near;
      setSel(near);
    }
  };

  const tick = (t: number) => {
    const st = s.current;
    const dt = Math.min(0.032, (t - st.last) / 1000 || 0.016);
    st.last = t;
    if (st.mode === "spring") {
      st.vel += ((st.target - st.pos) * STIFF - st.vel * DAMP) * dt;
      st.pos += st.vel * dt;
      if (Math.abs(st.target - st.pos) < 0.0008 && Math.abs(st.vel) < 0.01) {
        st.pos = st.target;
        st.vel = 0;
        st.mode = "idle";
      }
    } else if (st.mode === "glide") {
      st.pos += (st.target - st.pos) * (1 - Math.exp(-dt / st.tau));
      if (Math.abs(st.target - st.pos) < 0.01) {
        st.pos = st.target;
        st.mode = "idle";
      }
    }
    render(t);
    const entering = t - st.openedAt < 1200;
    st.raf = st.open && (st.mode !== "idle" || entering) ? requestAnimationFrame(tick) : 0;
  };
  const run = () => {
    const st = s.current;
    if (!st.raf) {
      st.last = performance.now();
      st.raf = requestAnimationFrame(tick);
    }
  };
  const springTo = (i: number, v = s.current.vel) => {
    const st = s.current;
    st.target = clamp(Math.round(i));
    st.vel = v;
    st.mode = "spring";
    run();
  };

  // when it opens the row of the page you are on is in the middle (the first one on any other page)
  useEffect(() => {
    const st = s.current;
    st.open = open;
    if (!open) return;
    const i = Math.max(
      0,
      rows.findIndex((r) => r.href === path),
    );
    st.pos = st.target = i;
    st.vel = 0;
    st.mode = "idle";
    st.shown = -1;
    st.openedAt = performance.now();
    const el = box.current;
    const measure = () => {
      st.half = (el?.clientHeight ?? 0) / 2;
      run();
    };
    measure();
    window.addEventListener("resize", measure);
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      st.pos = clamp(st.pos + (e.deltaY / ITEM) * 0.8, -0.35, last + 0.35);
      st.vel = 0;
      st.mode = "free";
      window.clearTimeout(st.wheel);
      st.wheel = window.setTimeout(() => springTo(st.pos), 110);
      run();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") springTo(Math.round(st.target) + 1, 0);
      if (e.key === "ArrowUp") springTo(Math.round(st.target) - 1, 0);
    };
    el?.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      el?.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", measure);
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(st.wheel);
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // the finger: up / down moves the wheel, sideways does nothing (the box has touch-action: none)
  const down = (e: React.PointerEvent) => {
    const st = s.current;
    // a touch on a moving list only stops it (it must not open the row under the finger)
    const moving = st.mode === "glide" && Math.abs(st.target - st.pos) > 0.5;
    st.down = true;
    st.moved = moving ? 7 : 0;
    st.lastY = e.clientY;
    trail.current = [{ t: performance.now(), y: e.clientY }];
    st.vel = 0;
    st.mode = "drag";
    run();
  };
  const move = (e: React.PointerEvent) => {
    const st = s.current;
    if (!st.down) return;
    const dy = e.clientY - st.lastY;
    const now = performance.now();
    st.moved += Math.abs(dy);
    if (st.moved > 6 && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    const out = st.pos < 0 || st.pos > last; // past the first / last row it pulls back (rubber band)
    st.pos -= (dy / ITEM) * (out ? 0.35 : 1);
    st.lastY = e.clientY;
    const q = trail.current;
    q.push({ t: now, y: e.clientY });
    while (q.length > 2 && now - q[0].t > 100) q.shift();
  };
  const up = () => {
    const st = s.current;
    if (!st.down) return;
    st.down = false;
    if (st.moved <= 6) return springTo(st.pos, 0);
    const q = trail.current;
    const a = q[0];
    const b = q[q.length - 1];
    // rows per second; a finger that rested before lifting gives no flick
    const v = performance.now() - b.t > 80 || b.t - a.t < 8 ? 0 : Math.max(-40, Math.min(40, ((a.y - b.y) / ITEM) / ((b.t - a.t) / 1000)));
    if (st.pos < 0 || st.pos > last) return springTo(st.pos, 0);
    st.target = clamp(Math.round(st.pos + v * TAU));
    // the same speed as the finger at the start of the glide, also when the end of the list shortens the way
    st.tau = Math.min(TAU, Math.max(0.09, Math.abs(v) > 0.5 ? Math.abs((st.target - st.pos) / v) : 0.09));
    st.mode = "glide";
    run();
  };

  // one stable click handler, so a row is not re-drawn just because the list moved
  const act = useRef({ springTo, onClose });
  useEffect(() => {
    act.current = { springTo, onClose };
  });
  const pick = useCallback((i: number, e: React.MouseEvent) => {
    if (i !== s.current.shown) {
      e.preventDefault();
      act.current.springTo(i, 0);
    } else act.current.onClose();
  }, []);
  const setEl = useCallback((i: number, el: HTMLLIElement | null) => {
    els.current[i] = el;
  }, []);

  const cur = rows[sel];
  return createPortal(
    <div className="sw" data-open={open}>
      <div className="sw-back" onClick={onClose} aria-hidden />
      <div className="sw-panel" role="dialog" aria-label="Our services" inert={!open} data-lenis-prevent>
        <header className="sw-head">
          <div className="sw-title">
            <h2>Our services</h2>
            <span className="sw-count">
              {sel + 1}/{rows.length}
            </span>
          </div>
          <div className="sw-chips" role="tablist" aria-label="Service groups">
            {groups.map((g) => (
              <button key={g.label} type="button" role="tab" aria-selected={g.label === cur.group} className="sw-chip" onClick={() => springTo(g.start, 0)}>
                {g.label}
                <i>{g.n}</i>
              </button>
            ))}
          </div>
        </header>
        <div className="sw-list" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={(e) => s.current.moved > 6 && (e.preventDefault(), e.stopPropagation())}>
          <span className="sw-arc" aria-hidden />
          <span className="sw-mark" aria-hidden />
          <ul>
            {rows.map((r, i) => (
              <WheelRow key={r.href} r={r} i={i} on={i === sel} setEl={setEl} pick={pick} />
            ))}
          </ul>
        </div>
        <SmartLink href={cur.href} onClick={onClose} className="sw-go">
          <span className="swn" key={cur.label}>
            Open {cur.label}
          </span>
        </SmartLink>
      </div>
    </div>,
    document.body,
  );
}
