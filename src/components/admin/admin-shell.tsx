import Image from "next/image";
import Link from "next/link";
import { logout } from "@/actions/auth";
import { AdminIcon } from "@/components/admin/admin-icons";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminSideToggle } from "@/components/admin/admin-side-toggle";
import { MobileChrome } from "@/components/admin/app/mobile-chrome";
import type { AdminBadges } from "@/lib/admin-badges";
import { SITE_VERSION } from "@/lib/version";

// The frame of every admin screen: a floating glass sidebar (brand, alerts bell, date, menu, the signed-in admin, sign out) and the place for the screen.
// There is no top bar: the sidebar holds its details and can be folded into a narrow rail of icons (admin-side-toggle.tsx).
// The panel layout (app/admin/(panel)/layout.tsx) fills it with the real admin; the design sandbox fills it with sample data.
// The look is in styles/admin-shell.css (.ads-*).

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("") || "A";

/** "Friday" and "October 23, 2026", in Indian time (the same on the server and in the browser). */
export function todayIst(now = new Date()) {
  const parts = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", ...opts }).format(now);
  return { weekday: parts({ weekday: "long" }), date: parts({ month: "long", day: "numeric", year: "numeric" }) };
}

export function AdminShell({
  admin,
  badges,
  siteName = "We3vision",
  pathOverride,
  children,
}: {
  /** isSuper + areas = what this admin may open (lib/admin-grants.ts); left out (a design sandbox) = everything */
  admin: { name: string; email: string; isSuper?: boolean; areas?: readonly string[] };
  badges: AdminBadges;
  siteName?: string;
  pathOverride?: string;
  children: React.ReactNode;
}) {
  const { weekday, date } = todayIst();
  const access = { isSuper: admin.isSuper ?? true, areas: admin.areas ?? [] };
  const alerts = access.isSuper || access.areas.includes("alerts") ? badges.alerts : 0;
  return (
    <div className="ads-app">
      <MobileChrome admin={{ name: admin.name, email: admin.email }} badges={badges} access={access} />
      <aside className="ads-side">
        <div className="ads-head">
          <Link href="/admin" className="ads-brand">
            <Image src="/brand/logo-mark.webp" alt="" width={480} height={395} className="ads-brand-mark" />
            <span>
              <b>{siteName}</b>
              <small>Admin panel · v{SITE_VERSION}</small>
            </span>
          </Link>
          <p className="ads-date">
            {weekday}, {date}
          </p>
          <div className="ads-tools">
            <AdminSideToggle />
            <Link href="/admin/alerts" className="ads-bell" aria-label={alerts > 0 ? `${alerts} unread alerts` : "Alerts"} title="Alerts" data-hot={alerts > 0}>
              <AdminIcon name="bell" size={18} />
              {alerts > 0 && <span className="ads-bell-dot">{alerts > 99 ? "99+" : alerts}</span>}
            </Link>
          </div>
        </div>
        <AdminNav badges={badges} pathOverride={pathOverride} access={access} />
        <div className="ads-side-foot">
          <a href="/" target="_blank" rel="noreferrer" className="ads-site-link ads-view" title="View website">
            <span>View website</span>
            <AdminIcon name="external" size={15} />
          </a>
          <div className="ads-who" title={admin.email}>
            <span className="ads-avatar" aria-hidden="true">
              {initials(admin.name)}
            </span>
            <span>
              <b>{admin.name}</b>
              <small>{access.isSuper ? "Master admin" : "Team member"}</small>
            </span>
          </div>
          <Link href="/admin/security" className="ads-site-link ads-account">
            Account security
          </Link>
          <form action={logout}>
            <button className="ads-logout" title="Sign out">
              <span>Sign out</span>
              <AdminIcon name="logout" size={18} />
            </button>
          </form>
        </div>
      </aside>
      <div className="ads-main">
        <div className="ads-content">{children}</div>
      </div>
    </div>
  );
}
