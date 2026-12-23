"use client";

import { useState } from "react";
import Link from "next/link";

type Props = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string };

/**
 * Internal paths use next/link; anchors, mailto/tel and external URLs use a plain <a>.
 * Internal links are prefetched only when the visitor shows intent (mouse, keyboard focus, touch). By default next/link fetches the page
 * of every link on screen, with its CSS and JS, which added pages nobody had asked for to the first load.
 */
export function SmartLink({ href, children, onMouseEnter, onFocus, onTouchStart, ...rest }: Props) {
  const [wanted, setWanted] = useState(false);
  if (href.startsWith("/")) {
    return (
      <Link
        href={href}
        prefetch={wanted ? null : false}
        onMouseEnter={(e) => {
          setWanted(true);
          onMouseEnter?.(e);
        }}
        onFocus={(e) => {
          setWanted(true);
          onFocus?.(e);
        }}
        onTouchStart={(e) => {
          setWanted(true);
          onTouchStart?.(e);
        }}
        {...rest}
      >
        {children}
      </Link>
    );
  }
  const external = /^https?:\/\//i.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onMouseEnter={onMouseEnter}
      onFocus={onFocus}
      onTouchStart={onTouchStart}
      {...rest}
    >
      {children}
    </a>
  );
}
