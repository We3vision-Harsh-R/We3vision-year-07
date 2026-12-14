import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session-token";
import { VIEW_COOKIE, mobilePathFor, wantsMobile } from "@/lib/device";
import { shield, takeAlerts } from "@/lib/shield";
import { wantsMarkdown } from "@/lib/markdown";

// 0) The shield: hacking tools, attack text in the address and floods are answered here, before any page runs (src/lib/shield.ts).
// 1) First line of defence for /admin. Pages and server actions re-check with requireAdmin().
// 2) Device routing: a phone or tablet that asks for a page which has a mobile version is served /m/<page> (a rewrite: the address in the
//    browser does not change; the /m/ address itself redirects to the clean one). Everything else is untouched. See src/lib/device.ts and brain/03-architecture.md.
// Security headers on every page answer. The CSP is wide enough for what the site loads (Next inline scripts, 3D blob workers, images/video, the
// chat and AI endpoints on this origin) but closes plugins, <base> tricks, foreign forms and framing. next.config.ts adds its own (the browser applies both).
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'") + (process.env.NEXT_PUBLIC_GA_ID ? " https://www.googletagmanager.com" : "") + " blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' blob: data: https:; font-src 'self' data:; connect-src 'self' https: wss: blob: data:; worker-src 'self' blob:; frame-src 'self' https:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
const HEADERS: Record<string, string> = {
  "Content-Security-Policy": CSP,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Strict-Transport-Security": "max-age=31536000",
};
const secure = (res: NextResponse, pathname: string) => {
  for (const [k, v] of Object.entries(HEADERS)) res.headers.set(k, v);
  // the drawing library of the Graphics page (p5) builds code from text; only that page may (its own address, the phone rewrite keeps it)
  if (pathname === "/graphics") res.headers.set("Content-Security-Policy", CSP.replace("'unsafe-inline' ", "'unsafe-inline' 'unsafe-eval' "));
  // the same address gives HTML or Markdown depending on the Accept header: caches must know
  res.headers.append("Vary", "Accept");
  return res;
};

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  return secure(await route(request, event), request.nextUrl.pathname);
}

async function route(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const stop = shield(pathname, request.nextUrl.search, request.headers.get("user-agent") ?? "", ip, Date.now(), request.headers.get("x-forwarded-for") || ip);
  const alerts = takeAlerts();
  if (alerts.length) event.waitUntil(import("@/lib/alerts").then(({ raiseAlert }) => Promise.all(alerts.map((a) => raiseAlert(a)))).catch(() => undefined));
  if (stop) {
    const headers: Record<string, string> = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
    if (stop.retryAfter) headers["Retry-After"] = String(stop.retryAfter);
    return new NextResponse(stop.text, { status: stop.status, headers });
  }

  // an AI agent that asks for Markdown (Accept: text/markdown) gets the Markdown copy of the public page; the address does not change (api/markdown/route.ts)
  if ((request.method === "GET" || request.method === "HEAD") && wantsMarkdown(request.headers.get("accept")) && !/^\/(admin|api|preview|m\/preview)(\/|$)/.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/markdown";
    url.search = `?path=${encodeURIComponent(pathname)}`;
    return NextResponse.rewrite(url);
  }

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") return NextResponse.next({ headers: { "Cache-Control": "no-store" } });
    let userId: string | null = null;
    try {
      userId = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
    } catch {
      // SESSION_SECRET not configured: nobody can be logged in.
    }
    if (!userId) {
      // the page the admin wanted comes back after the login (the OAuth consent screen of Admin > AI Integrations needs it)
      const login = new URL("/admin/login", request.url);
      if (pathname !== "/admin") login.searchParams.set("next", pathname + request.nextUrl.search);
      return NextResponse.redirect(login);
    }
    return NextResponse.next({ headers: { "Cache-Control": "no-store" } }); // admin pages hold personal data: never cached
  }

  // only plain page requests are rewritten (a server action is a POST to the page and must reach the same page)
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
  // the phone pages live inside the server at /m/<page>, but that address is never shown or served: a visit to /m/careers (an old link, a typed address) goes to /careers, and the phone then gets its page from the rewrite below
  if ((pathname === "/m" || pathname.startsWith("/m/")) && !pathname.startsWith("/m/preview")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(2).replace(/^\/+/, "/") || "/";
    return NextResponse.redirect(url, 308);
  }
  if (pathname === "/m/preview" || pathname.startsWith("/m/preview/") || pathname.startsWith("/preview")) return NextResponse.next();

  // ?view=desktop or ?view=mobile: the visitor chooses by hand (remembered in a cookie)
  const asked = request.nextUrl.searchParams.get("view");
  // (a saved "mobile" choice is not kept for a real desktop browser: a laptop must not get the phone app because of an old ?view=mobile; the browser says it is a desktop with Sec-CH-UA-Mobile ?0 and a desktop platform)
  const saved = request.cookies.get(VIEW_COOKIE)?.value;
  const platform = request.headers.get("sec-ch-ua-platform") ?? "";
  const desktopBrowser = request.headers.get("sec-ch-ua-mobile") === "?0" && /Windows|macOS|Linux|Chrome OS/i.test(platform);
  const choice = asked === "desktop" || asked === "mobile" ? asked : saved === "mobile" && desktopBrowser ? undefined : saved;

  const target = wantsMobile(request.headers, choice) ? mobilePathFor(pathname) : null;
  let res: NextResponse;
  if (target) {
    const url = request.nextUrl.clone();
    url.pathname = target;
    res = NextResponse.rewrite(url);
  } else {
    res = NextResponse.next();
  }
  // "desktop" is remembered for 30 days; "mobile" only until the browser is closed
  if (asked === "desktop") res.cookies.set(VIEW_COOKIE, asked, { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax" });
  else if (asked === "mobile") res.cookies.set(VIEW_COOKIE, asked, { path: "/", sameSite: "lax" });
  // the same address gives a different page to a phone and to a laptop: caches (CDN, Google) must know
  res.headers.set("Vary", "User-Agent, Sec-CH-UA-Mobile, Sec-CH-UA-Platform");
  // a page that has a phone twin is NOT kept in a shared cache (a CDN that ignores Vary would give the phone page to a laptop, and the laptop page to a phone)
  if (mobilePathFor(pathname)) res.headers.set("Cache-Control", "private, no-cache, must-revalidate");
  return res;
}

// admin + page requests; not the Next.js internals, the API, uploaded media or any file with an extension (images, fonts, scripts…),
// except the addresses that hacking tools try (/.env, /.git/config, /wp-login.php …): those reach the shield
export const config = {
  matcher: [
    "/((?!_next/|api/|media/|.*\\..*).*)",
    "/((?:.*/)?\\.(?:env|git|svn|hg|htaccess|htpasswd|aws|ssh|DS_Store)(?:[/.].*)?)",
    "/(.*\\.(?:php\\d?|aspx?|jsp|cgi|pl|env|ini|sql|bak|old|swp|sh|cfg|conf|log|ya?ml)(?:[/.].*)?)",
  ],
};
