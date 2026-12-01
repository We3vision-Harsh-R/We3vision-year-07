"use client";

import { HEADER_MARK, HEADER_TEXT } from "@/lib/hashed-assets";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SmartLink } from "./smart-link";

/**
 * The logo at the top centre of every page (links home), always on the screen. When a page opens, the icon opens into the white logo with the company
 * name beside the mark (and stays so). As soon as the page is scrolled the name slides into the mark and fades, the logo shrinks and the mark settles in a small glass
 * tile: the horizontal logo turns into the icon (and back when you scroll to the top). The look is in globals.css (.lm-*).
 */
export function LogoMark({ name }: { name: string }) {
  // it starts as the icon: at the top of the page the icon opens into the logo after a moment (and stays), once the page is scrolled it folds back
  const [scrolled, setScrolled] = useState(true);
  // on an article, project or job page the logo fades away while the visitor reads (it would lie on the text) and comes back near the top
  const reading = /^\/(blog|portfolio|careers)\/[^/]+/.test(usePathname());
  const [faded, setFaded] = useState(false);
  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 30);
      setFaded(window.scrollY > 240);
    };
    const intro = window.setTimeout(on, 500);
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.clearTimeout(intro);
      window.removeEventListener("scroll", on);
    };
  }, []);

  return (
    <div className="lm" data-scrolled={scrolled} data-faded={reading && faded}>
      <SmartLink href="/" aria-label={`${name} home`}>
        {/* shown 44 px high: two sizes of each picture (srcset), hashed file names (lib/hashed-assets.ts), loaded first */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HEADER_MARK.src} srcSet={HEADER_MARK.srcSet} sizes="56px" alt="" width={HEADER_MARK.width} height={HEADER_MARK.height} fetchPriority="high" decoding="async" className="lm-mark" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HEADER_TEXT.src} srcSet={HEADER_TEXT.srcSet} sizes="112px" alt={name} width={HEADER_TEXT.width} height={HEADER_TEXT.height} fetchPriority="high" decoding="async" className="lm-text" />
      </SmartLink>
    </div>
  );
}
