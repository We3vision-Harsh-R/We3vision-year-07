"use client";

import { useEffect } from "react";

// The cartoon guides (.ch, avatar.tsx) have a walk cycle that runs all the time, and a page can hold more than a hundred of them (the timeline of the
// About page alone has ~100). Their parts are SVG shapes, so every one of those animations is worked out on the main thread on every frame, also for
// the people nobody can see. This pauses the animations of every figure that is off the screen (and starts them again when it comes back), which
// keeps the scroll smooth. Nothing changes for what the visitor can see: a paused figure stands exactly where its cycle stopped.
// The same for any element marked data-pause-off (a big animated section: the services of the home page, the tech space, the footer):
// while it is off the screen all the animations inside it are paused (globals.css), so they cost nothing.
export function PauseOffscreen() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.setAttribute("data-off", e.isIntersecting ? "false" : "true");
      },
      { rootMargin: "160px 0px" },
    );
    const seen = new WeakSet<Element>();
    // An element inside a section that React has not hydrated yet (LazyHydrate, a streamed part) must not get data-off before React reaches
    // it: the server HTML had no such attribute, so React would report a hydration mismatch. React tags every node it has hydrated with an
    // own "__reactFiber$..." key; until a node has one it is left alone and looked at again on a later scan (scroll, page change).
    const hydrated = (el: Element) => Object.keys(el).some((k) => k.startsWith("__reactFiber$"));
    let waiting = false;
    const scan = () => {
      waiting = false;
      // every section of the page and the footer count as a "big animated section" too (v248): what is off the screen costs nothing
      document.querySelectorAll(".ch, [data-pause-off], main section, footer").forEach((el) => {
        if (seen.has(el)) return;
        if (!hydrated(el)) {
          waiting = true;
          return;
        }
        if (!el.hasAttribute("data-pause-off") && !el.classList.contains("ch")) el.setAttribute("data-pause-off", "");
        seen.add(el);
        io.observe(el);
      });
    };
    scan();
    // figures are added later too (a section that mounts when it comes near, the menu): look again when the page changes (at most a few times per second)
    let timer = 0;
    const mo = new MutationObserver(() => {
      if (!timer) {
        timer = window.setTimeout(() => {
          timer = 0;
          scan();
        }, 350);
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    // a lazily hydrated section wakes up on scroll without changing the DOM, so while some figures still wait, scroll looks again (throttled too)
    // phone / tablet (v248): while the page is being scrolled the frosted-glass blur of the content is switched off (globals.css, pfx-) and comes
    // back 140 ms after the scroll stops, so a scroll frame never has to blur a screen full of cards (the blur is the most expensive thing to draw)
    const root = document.documentElement;
    const narrow = window.matchMedia("(max-width: 1023.98px)");
    let calm = 0;
    const onScroll = () => {
      if (narrow.matches) {
        if (!calm) root.setAttribute("data-scrolling", "");
        window.clearTimeout(calm);
        calm = window.setTimeout(() => {
          calm = 0;
          root.removeAttribute("data-scrolling");
        }, 140);
      }
      if (waiting && !timer) {
        timer = window.setTimeout(() => {
          timer = 0;
          scan();
        }, 350);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      mo.disconnect();
      io.disconnect();
      if (timer) window.clearTimeout(timer);
      window.clearTimeout(calm);
      root.removeAttribute("data-scrolling");
    };
  }, []);

  return null;
}
