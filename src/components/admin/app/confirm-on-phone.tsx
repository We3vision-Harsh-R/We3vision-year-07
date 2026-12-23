"use client";

/** Wraps the button of a delete form: on a phone, where a tap happens by mistake easily, it asks first. */
export function ConfirmOnPhone({ message, children }: { message: string; children: React.ReactNode }) {
  return (
    <span
      className="contents"
      onClickCapture={(e) => {
        if (window.matchMedia("(max-width: 900px), (max-height: 500px) and (pointer: coarse)").matches && !window.confirm(message)) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      {children}
    </span>
  );
}
