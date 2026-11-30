"use client";

import { Children, isValidElement, type CSSProperties, type ReactNode } from "react";
import { GlassSelect, type GlassOption, type GlassVariant } from "@/components/site/glass-select";

// The dropdown of the admin panel: the same glass menu as the website (components/site/glass-select.tsx), but written like a plain <select>: put
// <option value="x">Label</option> (also <optgroup>, fragments and .map()) inside it, and onChange gets an event-like { target: { value } }, so a
// screen only has to rename <select> to <AdminSelect> and give it a `label`. `variant`: field (full width, like a text field), inline (as wide as
// its words, in a toolbar), chip (a coloured pill in a table: pass the colour classes in `className`), bar (the dark action bar).
type OptionProps = { value?: string | number; children?: ReactNode; hidden?: boolean; disabled?: boolean; label?: string };
type GroupProps = { label?: string; children?: ReactNode };

const textOf = (n: ReactNode): string =>
  Children.toArray(n)
    .map((c) => (typeof c === "string" || typeof c === "number" ? String(c) : isValidElement(c) ? textOf((c.props as { children?: ReactNode }).children) : ""))
    .join("");

function collect(children: ReactNode, out: GlassOption[], group?: string) {
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return;
    if (c.type === "option") {
      const p = c.props as OptionProps;
      const label = p.label ?? textOf(p.children);
      out.push({ value: p.value != null ? String(p.value) : label, label, group, hidden: p.hidden, disabled: p.disabled });
    } else if (c.type === "optgroup") {
      const p = c.props as GroupProps;
      collect(p.children, out, p.label);
    } else {
      collect((c.props as { children?: ReactNode }).children, out, group);
    }
  });
}

export type AdminSelectEvent = { target: { value: string } };

export function AdminSelect({
  value,
  onChange,
  children,
  label,
  disabled,
  variant = "field",
  className,
  wrapClassName,
  style,
  name,
}: {
  value: string | number;
  onChange: (e: AdminSelectEvent) => void;
  children: ReactNode;
  /** What the dropdown is for, read out by a screen reader ("Sort", "Work type"). */
  label: string;
  disabled?: boolean;
  variant?: Exclude<GlassVariant, "glass">;
  /** extra classes of the closed button (the colour of a chip, the glow of "Looked after by") */
  className?: string;
  /** extra classes of the box around the button (for example "!mt-0" in a grid) */
  wrapClassName?: string;
  style?: CSSProperties;
  name?: string;
}) {
  const options: GlassOption[] = [];
  collect(children, options);
  return (
    <GlassSelect
      value={String(value)}
      options={options}
      label={label}
      disabled={disabled}
      variant={variant}
      buttonClassName={className}
      className={wrapClassName}
      style={style}
      name={name}
      onChange={(v) => onChange({ target: { value: v } })}
    />
  );
}
