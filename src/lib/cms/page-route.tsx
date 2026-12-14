import type { Metadata } from "next";
import { PageSections } from "@/components/site/sections";
import { TechPage, isTechPage } from "@/components/site/tech";
import { PageJsonLd } from "@/components/site/page-jsonld";
import { PAGES, type PageSlug } from "./pages";
import { getPublishedPage, getSiteSettings } from "./queries";
import { SHARE_IMAGE } from "@/lib/share-image";

// Shared by the route files of the editable pages, so each route file only says which page it shows.

// pages written for one country: they are not language copies of each other, so they carry only their own canonical address
const COUNTRY_PAGES: string[] = ["usa", "uk", "australia", "canada", "germany", "france", "new-zealand"];

export async function pageMetadata(slug: PageSlug): Promise<Metadata> {
  const [page, site] = await Promise.all([getPublishedPage(slug), getSiteSettings()]);
  const path = PAGES[slug].path;
  return {
    title: page.title,
    description: page.description,
    // one English page for every market: the same address is declared for India, USA, UK, Canada and Australia (valid hreflang)
    alternates: COUNTRY_PAGES.includes(slug) ? { canonical: path } : { canonical: path, languages: { "en-IN": path, "en-US": path, "en-GB": path, "en-CA": path, "en-AU": path, "en-NZ": path, "x-default": path } },
    openGraph: { type: "website", url: path, locale: "en_IN", siteName: site.legalName || site.name, title: page.title, description: page.description, images: [SHARE_IMAGE] },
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
  if (isTechPage(slug)) return <>{jsonLd}<TechPage slug={slug} sections={page.content.sections} site={site} /></>;
  return <>{jsonLd}<PageSections sections={page.content.sections} site={site} skin={skinOf(slug)} page={slug} /></>;
}
