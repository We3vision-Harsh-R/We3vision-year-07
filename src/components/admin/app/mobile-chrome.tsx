"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { logout } from "@/actions/auth";
import { AdminIcon } from "@/components/admin/admin-icons";
import { ADMIN_GROUPS, ADMIN_ITEMS_FLAT, addFor, canSee, isItemActive, tabsFor } from "@/components/admin/app/menu-items";
import type { AdminBadges } from "@/lib/admin-badges";

// The phone / tablet frame of the admin panel (brain/29): an app bar on top, a tab bar at the bottom and the whole menu in a sheet.
// It is in the page on every screen but styles/admin-app.css shows it only on a phone; a laptop keeps the sidebar.

type Access = { isSuper: boolean; areas: readonly string[] };

const onlineStore = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

type InstallEvent = Event & { prompt: () => Promise<void> };

export function MobileChrome({ admin, badges, access }: { admin: { name: string; email: string }; badges: AdminBadges; access: Access }) {
  const pathname = usePathname();
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const sheet = useRef<HTMLDialogElement>(null);
  const online = useSyncExternalStore(onlineStore, () => navigator.onLine, () => true);
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [help, setHelp] = useState(false);

  const items = ADMIN_ITEMS_FLAT.filter((i) => canSee(i, access));
  const item = [...items].sort((a, b) => b.href.length - a.href.length).find((i) => pathname === i.href || (i.href !== "/admin" && pathname.startsWith(i.href + "/")));
  const root = items.some((i) => i.href === pathname);
  const title = pathname === "/admin/security" ? "Account security" : pathname === "/admin/careers/interviews" ? "Interviews" : (item?.label ?? "Admin");
  const tabs = tabsFor(access);
  const add = addFor(pathname, access);
  const alerts = access.isSuper || access.areas.includes("alerts") ? badges.alerts : 0;
  const count = (i: (typeof items)[number]) => (i.badge ? badges[i.badge.key] : 0);
  const rest = items.filter((i) => !tabs.some((t) => t.href === i.href)).reduce((n, i) => n + count(i), 0);

  useEffect(() => {
    sheet.current?.close();
  }, [pathname]);

  useEffect(() => {
    const save = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", save);
    // a long page description is two lines on a phone; a tap opens it (styles/admin-app.css)
    const more = (e: MouseEvent) => {
      const p = (e.target as Element | null)?.closest?.(".ads-content h1 + p");
      if (p && !(e.target as Element).closest("a")) p.toggleAttribute("data-open");
    };
    document.addEventListener("click", more);
    return () => {
      window.removeEventListener("beforeinstallprompt", save);
      document.removeEventListener("click", more);
    };
  }, []);

  // a form whose Save button is lit and that was typed in has unsaved words: ask before leaving it
  const typed = useRef("");
  useEffect(() => {
    const mark = () => (typed.current = window.location.pathname);
    document.addEventListener("input", mark);
    return () => document.removeEventListener("input", mark);
  }, []);
  const back = () => {
    const unsaved = typed.current === pathname && document.querySelector(".aap-save > button:last-child:not(:disabled), .aap-save > div > button:last-child:not(:disabled)");
    if (unsaved && !window.confirm("Leave without saving?")) return;
    if (window.history.length > 1) router.back();
    else router.push(item?.href ?? "/admin");
  };

  return (
    <div className="aap" data-root={root}>
      <header className="aap-bar">
        {root ? (
          <span className="aap-mark" aria-hidden="true" />
        ) : (
          <button type="button" className="aap-icon" onClick={back} aria-label="Back">
            <AdminIcon name="back" size={22} />
          </button>
        )}
        <p className="aap-title">{title}</p>
        <button type="button" className="aap-icon" data-busy={refreshing} onClick={() => startRefresh(() => router.refresh())} aria-label="Refresh">
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 11a8 8 0 1 0-.9 4.6M20 4v7h-7" />
          </svg>
        </button>
        {items.some((i) => i.href === "/admin/alerts") && (
          <Link href="/admin/alerts" className="aap-icon" aria-label={alerts > 0 ? `${alerts} unread alerts` : "Alerts"}>
            <AdminIcon name="bell" size={21} />
            {alerts > 0 && <span className="aap-dot">{alerts > 99 ? "99+" : alerts}</span>}
          </Link>
        )}
        {add && (
          <Link href={add.href} className="aap-icon aap-add" aria-label={add.label}>
            +
          </Link>
        )}
      </header>
      {!online && (
        <p className="aap-offline" role="status">
          No internet. Changes will not be saved.
        </p>
      )}

      <nav className="aap-tabs" aria-label="Main">
        {tabs.map((t) => (
          <Link key={t.href} href={t.href} aria-current={isItemActive(t, pathname) ? "page" : undefined}>
            <AdminIcon name={t.icon} size={22} />
            {count(t) > 0 && <span className="aap-dot">{count(t)}</span>}
            <span>{t.label}</span>
          </Link>
        ))}
        <button type="button" onClick={() => sheet.current?.showModal()} aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          {rest > 0 && <span className="aap-dot">{rest}</span>}
          <span>Menu</span>
        </button>
      </nav>

      {/* a native modal dialog: Escape and the Android back button close it */}
      <dialog ref={sheet} className="aap-sheet" aria-label="Menu" onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}>
        <div className="aap-sheet-body">
          <div className="aap-sheet-head">
            <div>
              <b>{admin.name}</b>
              <small>{admin.email}</small>
            </div>
            <button type="button" className="aap-icon" onClick={() => sheet.current?.close()} aria-label="Close menu">
              <AdminIcon name="close" size={22} />
            </button>
          </div>
          {ADMIN_GROUPS.map((g) => {
            const list = g.items.filter((i) => canSee(i, access));
            if (!list.length) return null;
            return (
              <section key={g.id}>
                <h2>{g.title}</h2>
                <div className="aap-grid">
                  {list.map((i) => (
                    <Link key={i.href} href={i.href} aria-current={isItemActive(i, pathname) ? "page" : undefined} onClick={() => sheet.current?.close()}>
                      <AdminIcon name={i.icon} size={24} />
                      {count(i) > 0 && <span className="aap-dot">{count(i)}</span>}
                      <span>{i.label}</span>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
          <div className="aap-rows">
            {install && (
              <button type="button" onClick={() => install.prompt().finally(() => setInstall(null))}>
                Install app
              </button>
            )}
            <button type="button" onClick={() => setHelp((v) => !v)} aria-expanded={help}>
              Add to home screen
            </button>
            {help && <p>Android (Chrome): menu ⋮ → “Add to home screen” or “Install app”. iPhone (Safari): Share button → “Add to Home Screen”.</p>}
            <Link href="/admin/security" onClick={() => sheet.current?.close()}>
              Account security
            </Link>
            <a href="/" target="_blank" rel="noreferrer">
              View website
            </a>
            <form action={logout}>
              <button className="aap-signout">Sign out</button>
            </form>
          </div>
        </div>
      </dialog>
    </div>
  );
}
