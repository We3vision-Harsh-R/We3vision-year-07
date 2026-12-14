import type { Metadata } from "next";
import { PageSections } from "@/components/site/sections";
import { TechPage, isTechPage } from "@/components/site/tech";
import { PageJsonLd } from "@/components/site/page-jsonld";
import { TopicLinks } from "@/components/site/topic-links";
import { PAGES, type PageSlug } from "./pages";
import { getPublishedPage, getSiteSettings } from "./queries";
import { SHARE_IMAGE } from "@/lib/share-image";

// Shared by the route files of the editable pages, so each route file only says which page it shows.

// hreflang: only the country pages are versions of one another (same offer, written for one market). x-default is the neutral page for everybody
// else. Every page of the set, the neutral one too, lists the whole set (search engines ignore a one-way link). No other page declares hreflang.
const HREFLANG: Record<string, string> = {
  "en-US": "/software-development-company-usa",
  "en-GB": "/software-development-company-uk",
  "en-CA": "/software-development-company-canada",
  "en-AU": "/software-development-company-australia",
  "en-NZ": "/software-development-company-new-zealand",
  "en-DE": "/software-development-company-germany",
  "en-FR": "/software-development-company-france",
  "x-default": "/software-development-services",
};
const HREFLANG_PAGES = new Set(Object.values(HREFLANG));

// the share card says which market a country page is written for; every other page is from India
const OG_LOCALE: Record<string, string> = { usa: "en_US", uk: "en_GB", australia: "en_AU", canada: "en_CA", "new-zealand": "en_NZ" };

export async function pageMetadata(slug: PageSlug): Promise<Metadata> {
  const [page, site] = await Promise.all([getPublishedPage(slug), getSiteSettings()]);
  const path = PAGES[slug].path;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: path, ...(HREFLANG_PAGES.has(path) ? { languages: HREFLANG } : {}) },
    openGraph: { type: "website", url: path, locale: OG_LOCALE[slug] ?? "en_IN", siteName: site.legalName || site.name, title: page.title, description: page.description, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: page.title, description: page.description, images: [SHARE_IMAGE.url] },
  };
}

/** The pages that have the redesigned sections. Home, About, Metaverse and Brand Design keep the earlier ones. */
const PAGE_LIST_SLUGS = ["surat","usa","uk","australia","canada","germany","france","new-zealand","internship","portfolio","blog","contact","careers","headless-cms","custom-wordpress","shopify","custom-woocommerce","shopify-app","wordpress-plugin","shopify-plugin","software","brand-development","brand-kit","brand-video","zero-to-n","meta-marketing","physical-marketing","products","webugmate","wejobs","wethink","wepresent"];
const MODERN: PageSlug[] = ["ai", "webdev", "mobile", "ui-ux-design", "crm", "animation", "3d-modeling", "graphics", "seo", "team", ...PAGE_LIST_SLUGS] as PageSlug[];
export const skinOf = (slug: string): "classic" | "modern" => ((MODERN as string[]).includes(slug) ? "modern" : "classic");

export async function renderPage(slug: PageSlug) {
  const [page, site] = await Promise.all([getPublishedPage(slug), getSiteSettings()]);
  const jsonLd = <PageJsonLd slug={slug} title={page.title} description={page.description} />;
  const reading = <TopicLinks path={PAGES[slug].path} />;
  if (isTechPage(slug)) return <>{jsonLd}<TechPage slug={slug} sections={page.content.sections} site={site} />{reading}</>;
  return <>{jsonLd}<PageSections sections={page.content.sections} site={site} skin={skinOf(slug)} page={slug} />{reading}</>;
}
