import { retryOnce } from "@/lib/db-heal";
import "server-only";
import { db, hasDb } from "@/lib/db";
import { PAGES, type PageContent, type PageSlug } from "./pages";
import { SITE_DEFAULTS, normalizeSite, type SiteSettings } from "./settings";

// Page texts live ONLY in the code (lib/cms/content/*): the page text editor of the admin panel is gone. The database still holds the site settings.
// A database error on the settings THROWS: Next.js then keeps serving the last good cached page instead of showing other content.

export type PageView = { title: string; description: string; content: PageContent };

export async function getPublishedPage(slug: PageSlug): Promise<PageView> {
  const def = PAGES[slug];
  return { title: def.defaultSeo.title, description: def.defaultSeo.description, content: def.defaultContent };
}

/** The copyright line always shows the year of today (a year typed once in the admin panel would be old after New Year). */
const withCurrentYear = (site: SiteSettings): SiteSettings => ({ ...site, copyright: site.copyright.replace(/©s*d{4}/, `© ${new Date().getFullYear()}`) });

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!hasDb) return withCurrentYear(SITE_DEFAULTS);
  const row = await retryOnce(() => db.setting.findUnique({ where: { key: "site" } }));
  return withCurrentYear(row ? normalizeSite(row.value) : SITE_DEFAULTS);
}
