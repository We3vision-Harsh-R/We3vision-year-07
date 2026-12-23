"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tabs that exist only on a phone (styles/admin-app.css): a long screen is shown one part at a time.
 * A part is any element inside the SAME parent that carries data-ptab="<id>". On a laptop everything stays on the page.
 */
export function PhoneTabs({ tabs }: { tabs: readonly (readonly [string, string])[] }) {
  const [on, setOn] = useState(tabs[0][0]);
  const box = useRef<HTMLDivElement>(null);

  // after every draw, so a part that appears later is put away too
  useEffect(() => {
    box.current?.parentElement?.querySelectorAll<HTMLElement>("[data-ptab]").forEach((el) => el.classList.toggle("aap-off", el.dataset.ptab !== on));
  });

  return (
    <div ref={box} className="aap-only aap-scroll aap-ptabs" role="group" aria-label="Parts of this screen">
      {tabs.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={on === id} onClick={() => setOn(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}
