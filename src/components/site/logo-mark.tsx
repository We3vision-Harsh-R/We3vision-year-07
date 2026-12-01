"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
        {/* shown 44 px high (56 px wide): a 168 px copy is 3x for any screen, the 600 px file was 4 times too big */}
        <Image src="/brand/logo-white-sm.webp" alt="" width={168} height={131} priority unoptimized className="lm-mark" />
        <Image src="/brand/logo-text-white.webp" alt={name} width={700} height={277} priority unoptimized className="lm-text" />
      </SmartLink>
    </div>
  );
}
