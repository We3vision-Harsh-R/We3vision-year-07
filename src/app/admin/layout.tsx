import type { Metadata, Viewport } from "next";
import "../globals.css";
import "@/styles/admin-shell.css";
import "@/styles/admin-app.css";
import { SiteScrollbar } from "@/components/site/site-scrollbar";
import { RootShell, baseMetadata } from "@/lib/root-shell";

export const metadata: Metadata = {
  ...baseMetadata,
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
  // the panel installs on a phone as its own app, apart from the website (own name, icon and start page)
  manifest: "/admin.webmanifest",
  icons: { icon: "/pwa/admin-192.png", apple: "/pwa/admin-apple-180.png" },
  appleWebApp: { capable: true, statusBarStyle: "black", title: "W3V Admin" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0d0316" };

// ROOT LAYOUT of the admin panel (see src/lib/root-shell.tsx). ".ads" = the admin dress in the colours of the website (styles/admin-shell.css).
// The page scroll bar is the glass one of the website (SiteScrollbar; "sb-pre" hides the native bar from the first paint so the page does not jump).
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootShell htmlClass="sb-pre">
      <div className="ads min-h-screen">{children}</div>
      <SiteScrollbar />
    </RootShell>
  );
}
