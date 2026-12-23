"use client";

import { useEffect } from "react";

// The button that folds the admin sidebar into a narrow rail of icons and brings it back. The choice is kept in this browser; the look is
// html[data-ads-side="rail"] in styles/admin-shell.css.
const KEY = "we3.admin.side";

export function AdminSideToggle() {
  useEffect(() => {
    if (window.localStorage.getItem(KEY) === "rail") document.documentElement.dataset.adsSide = "rail";
  }, []);
  const flip = () => {
    const root = document.documentElement;
    const rail = root.dataset.adsSide !== "rail";
    if (rail) root.dataset.adsSide = "rail";
    else delete root.dataset.adsSide;
    try {
      window.localStorage.setItem(KEY, rail ? "rail" : "full");
    } catch {
      /* private mode: the choice just is not remembered */
    }
  };
  return (
    <button type="button" className="ads-fold" onClick={flip} aria-label="Fold or open the menu" title="Fold or open the menu">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 6l-6 6 6 6" />
      </svg>
    </button>
  );
}
