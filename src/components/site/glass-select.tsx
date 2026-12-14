"use client";

import "@/styles/glass-select.css";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type InputHTMLAttributes, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

// THE dropdown of the whole site and of the admin panel, in the look of the iOS 26 pop-up menu: a button with the up-down arrows and a menu of
// liquid glass (blurred, bright rim, a check mark on the chosen row, the glass scroll bar when the list is long) that opens under it, or above it
// when there is no room. It replaces the plain <select> and <datalist> of the browser, which cannot be styled. Keyboard: arrows, Home / End, Enter,
// Escape. The menu is drawn in <body>, so nothing can clip it. Variants (only the closed button changes, the menu is always the same glass):
//   glass  = the website, a frosted button          field / inline = the admin form field (full width / as wide as its text)
//   chip   = a small coloured pill inside a table    bar = the dark action bar of the admin
// The same menu look is used by the careers form lists (.cj-dd-list) and the chat service list (.pd-service-options): see glass-select.css.
export type GlassOption = { value: string; label: string; group?: string; hidden?: boolean; disabled?: boolean };
export type GlassVariant = "glass" | "field" | "inline" | "chip" | "bar";

type Pos = { left: number; top: number; width: number; maxH: number; up: boolean };

/** Where the menu goes: under the button, or above it when there is not enough room below. */
function place(r: DOMRect, minWidth = 220): Pos {
  const below = window.innerHeight - r.bottom - 16;
  const above = r.top - 16;
  const up = below < 240 && above > below;
  const maxH = Math.max(160, Math.min(360, up ? above : below));
  const width = Math.max(r.width, minWidth);
  return { left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)), top: up ? r.top - 8 : r.bottom + 8, width, maxH, up };
}
const menuStyle = (pos: Pos): CSSProperties => ({ left: pos.left, width: pos.width, maxHeight: pos.maxH, ...(pos.up ? { bottom: window.innerHeight - pos.top } : { top: pos.top }) });

export function GlassSelect({
  value,
  options,
  onChange,
  label,
  disabled,
  className,
  variant = "glass",
  buttonClassName,
  style,
  name,
}: {
  value: string;
  options: GlassOption[];
  onChange: (v: string) => void;
  label: string;
  disabled?: boolean;
  className?: string;
  variant?: GlassVariant;
  buttonClassName?: string;
  style?: CSSProperties;
  name?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const uid = useId();
  const cur = options.find((o) => o.value === value);
  const shown = options.filter((o) => !o.hidden);

  const show = useCallback(() => {
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    setPos(place(r));
    setOpen(true);
  }, []);
  const close = useCallback((focus = true) => {
    setOpen(false);
    if (focus) btn.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const row = list.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? list.current?.querySelector<HTMLElement>('[role="option"]');
    row?.scrollIntoView({ block: "nearest" });
    row?.focus({ preventScroll: true });
    const away = (e: Event) => { if (!list.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) close(false); };
    const leave = (e: Event) => { if (!list.current?.contains(e.target as Node)) close(false); };
    window.addEventListener("pointerdown", away, true);
    window.addEventListener("scroll", leave, true);
    window.addEventListener("resize", leave);
    return () => {
      window.removeEventListener("pointerdown", away, true);
      window.removeEventListener("scroll", leave, true);
      window.removeEventListener("resize", leave);
    };
  }, [open, close]);

  const keys = (e: KeyboardEvent) => {
    const rows = [...(list.current?.querySelectorAll<HTMLElement>('[role="option"]:not(:disabled)') ?? [])];
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => { e.preventDefault(); rows[(n + rows.length) % rows.length]?.focus(); };
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(rows.length - 1);
    else if (e.key === "Tab") close(false);
  };

  return (
    <div className={`gsel gsel-v-${variant}${open ? " is-open" : ""}${className ? ` ${className}` : ""}`}>
      <button
        ref={btn}
        type="button"
        className={`gsel-btn${buttonClassName ? ` ${buttonClassName}` : ""}`}
        style={style}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${uid}-l` : undefined}
        aria-label={`${label}: ${cur?.label ?? ""}`}
        disabled={disabled}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => { if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !open) { e.preventDefault(); show(); } }}
      >
        <span className="gsel-val">{cur?.label ?? ""}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 9.500 12 5.500l4 4M8 14.500l4 4 4-4" /></svg>
      </button>
      {name && <input type="hidden" name={name} value={value} />}
      {open && pos && typeof document !== "undefined" &&
        createPortal(
          <ul
            ref={list}
            id={`${uid}-l`}
            role="listbox"
            aria-label={label}
            className={`gsel-menu${pos.up ? " is-up" : ""}`}
            style={menuStyle(pos)}
            onKeyDown={keys}
            data-lenis-prevent
          >
            {shown.map((o, i) => (
              <li key={o.value + i} role="presentation">
                {o.group && o.group !== shown[i - 1]?.group && <span className="gsel-group">{o.group}</span>}
                <button type="button" role="option" disabled={o.disabled} aria-selected={o.value === value} className={`gsel-opt${o.value === value ? " is-on" : ""}`} onClick={() => { onChange(o.value); close(); }}>
                  <span>{o.label}</span>
                  {o.value === value && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" /></svg>}
                </button>
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </div>
  );
}

/** A text box with a list of suggestions in the same glass menu (what a <datalist> does, but styled). Typing still works for any text; a click, or
 *  the arrows + Enter, put a suggestion in the box. `onChange` gets the new text. */
export function GlassSuggest({
  value,
  onChange,
  options,
  onKeyDown,
  onFocus,
  onBlur,
  ...input
}: { value: string; onChange: (v: string) => void; options: readonly string[] } & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "list">) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  const [hi, setHi] = useState(-1);
  const box = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const uid = useId();
  const q = value.trim().toLowerCase();
  const shown = options.filter((o) => (!q || o.toLowerCase().includes(q)) && o.toLowerCase() !== q);
  const visible = open && !!pos && shown.length > 0;

  const show = () => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(place(r, 160));
    setOpen(true);
  };
  const pick = (o: string) => {
    onChange(o);
    setOpen(false);
    setHi(-1);
    box.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!list.current?.contains(e.target as Node) && e.target !== box.current) setOpen(false); };
    const leave = (e: Event) => { if (!list.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("pointerdown", away, true);
    window.addEventListener("scroll", leave, true);
    window.addEventListener("resize", leave);
    return () => {
      window.removeEventListener("pointerdown", away, true);
      window.removeEventListener("scroll", leave, true);
      window.removeEventListener("resize", leave);
    };
  }, [open]);

  useEffect(() => {
    if (hi >= 0) list.current?.querySelectorAll<HTMLElement>('[role="option"]')[hi]?.scrollIntoView({ block: "nearest" });
  }, [hi]);

  return (
    <>
      <input
        {...input}
        ref={box}
        value={value}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={visible}
        aria-controls={visible ? `${uid}-l` : undefined}
        aria-activedescendant={visible && hi >= 0 ? `${uid}-o${hi}` : undefined}
        autoComplete="off"
        onChange={(e) => { onChange(e.target.value); setHi(-1); show(); }}
        onFocus={(e) => { show(); onFocus?.(e); }}
        onBlur={onBlur}
        onKeyDown={(e) => {
          if (visible && e.key === "ArrowDown") { e.preventDefault(); setHi((hi + 1) % shown.length); return; }
          if (visible && e.key === "ArrowUp") { e.preventDefault(); setHi((hi - 1 + shown.length) % shown.length); return; }
          if (visible && e.key === "Enter" && hi >= 0) { e.preventDefault(); pick(shown[hi]); return; }
          if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); return; }
          onKeyDown?.(e);
        }}
      />
      {visible && typeof document !== "undefined" &&
        createPortal(
          <ul ref={list} id={`${uid}-l`} role="listbox" className={`gsel-menu${pos!.up ? " is-up" : ""}`} style={menuStyle(pos!)} onPointerDown={(e) => e.preventDefault()} data-lenis-prevent>
            {shown.map((o, i) => (
              <li key={o} role="presentation">
                <button type="button" tabIndex={-1} role="option" id={`${uid}-o${i}`} aria-selected={i === hi} className={`gsel-opt${i === hi ? " is-hi" : ""}`} onClick={() => pick(o)}>
                  <span>{o}</span>
                </button>
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </>
  );
}
