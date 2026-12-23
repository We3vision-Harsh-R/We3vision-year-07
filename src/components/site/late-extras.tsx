"use client";

import { useEffect, useState, type ComponentType } from "react";

import { CHAT_FULL_ON } from "@/lib/chat-overlay"; // the full-screen chat (task 160)
import { isLite, sniffBusyLag, sniffSlow, watchHidden } from "@/lib/lite"; // light mode for weak laptops (see lib/lite.ts)

/**
 * The extras that are not needed to see and use the first screen: the custom mouse cursor and the pause of off-screen
 * figures. Their code is a separate chunk that the browser fetches when it is idle, right after the first paint, instead of with every page.
 */
export function LateExtras() {
  const [parts, setParts] = useState<{ Cursor: ComponentType; Pause: ComponentType; Chat: ComponentType | null; Fx: ComponentType } | null>(null);
  const [lite, setLite] = useState(false);
  useEffect(() => {
    let off = false;
    const stop = [watchHidden(), sniffSlow(() => setLite(true)), sniffBusyLag(() => setLite(true))];
    const load = () => {
      setLite(isLite());
      // (task 162: the full-screen chat is for laptop and desktop screens only, so phones and tablets do not even fetch it)
            const desk = window.matchMedia("(min-width: 1024px)").matches;
      // the full-screen chat (task 160): every chat box of the site opens its conversation in it
      const chat = CHAT_FULL_ON && desk ? import("./chat-overlay").then((m) => m.ChatOverlay) : Promise.resolve(null);
      void Promise.all([import("./custom-cursor"), import("./pause-offscreen"), chat, import("./page-fx")]).then(([cursor, pause, Chat, fx]) => {
        if (!off) setParts({ Cursor: cursor.CustomCursor, Pause: pause.PauseOffscreen, Chat, Fx: fx.PageFx });
      });
    };
    const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (h: number) => void };
    const handle = w.requestIdleCallback ? w.requestIdleCallback(load, { timeout: 1500 }) : window.setTimeout(load, 400);
    return () => {
      off = true;
      stop.forEach((f) => f());
      if (w.requestIdleCallback) w.cancelIdleCallback?.(handle);
      else window.clearTimeout(handle);
    };
  }, []);
  if (!parts) return null;
  const { Cursor, Pause, Chat, Fx } = parts;
  return (
    <>
      {!lite && <Cursor />}
      <Pause />
      <Fx />
      {Chat && <Chat />}
    </>
  );
}
