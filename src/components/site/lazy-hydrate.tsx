"use client";

import { Activity, use, useEffect, useRef, useState, type ReactNode } from "react";

// LAZY HYDRATION (2026-11-06, optimize phase 9). The section is rendered on the server as always (text, links and SEO are in the page source), but
// its JavaScript is only downloaded and started when the section comes within ~800 px of the screen. Until then React keeps the server HTML as it
// is: the Gate below suspends while it hydrates, and an Activity boundary that suspends during hydration stays dehydrated (clicks on it are replayed
// once it wakes up). It must be <Activity>, not <Suspense>: in a prerender React moves every large Suspense boundary to a hidden block after
// </main>, so readers without JavaScript (many AI crawlers, the Markdown copy) saw only the first section. The sentinel is a 1 px absolute box just before the section; it takes no room, so `main > section` rules still match.
// true once the first page is on the screen: from then on a section is new (a page change inside the site), there is no server HTML to keep, and
// waiting here would hold the whole page change back for ever (the click then only worked after the 8 s page reload of page-fx.tsx)
let firstPageDone = false;

/** mounted once in the site layout */
export function HydrationMark() {
  useEffect(() => {
    firstPageDone = true;
  }, []);
  return null;
}

function Gate({ wake, children }: { wake: Promise<void> | null; children: ReactNode }) {
  if (wake && typeof window !== "undefined") use(wake);
  return children;
}

export function LazyHydrate({ children }: { children: ReactNode }) {
  const [wake] = useState(() => {
    let open = () => {};
    const promise = new Promise<void>((r) => (open = r));
    return { promise, open };
  });
  const [wait] = useState(() => !firstPageDone);
  const sentinel = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === "undefined") return wake.open();
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        wake.open();
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [wake]);
  return (
    <>
      <span ref={sentinel} data-lh aria-hidden style={{ position: "absolute", width: 1, height: 1, pointerEvents: "none" }} />
      <Activity>
        <Gate wake={wait ? wake.promise : null}>{children}</Gate>
      </Activity>
    </>
  );
}
