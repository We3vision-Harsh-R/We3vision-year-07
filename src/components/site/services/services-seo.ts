import { ALL } from "./services-data";
import { breadcrumbNode, organizationRef, serviceNode, siteBase, webPageNode, websiteNode } from "@/lib/seo/schema";
import { SHARE_IMAGE } from "@/lib/share-image";
import type { Metadata } from "next";

// The search tags of /services, shared by the laptop page and the phone page (one address, so they must say the same).
const TITLE = "Our Services: Web, AI, Apps, Metaverse and Brand | We3vision";
const DESCRIPTION = "Every We3vision service in one place: web, apps, AI, CRM, metaverse, UI/UX, branding, Shopify, WordPress, SEO and marketing, from Surat, India.";

export const servicesMetadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/services" },
  openGraph: { type: "website", url: "/services", locale: "en_IN", title: TITLE, description: DESCRIPTION, images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [SHARE_IMAGE.url] },
};

/** structured data: the page, its trail, and the list of all services (same @id as on each service page) */
export function servicesGraph() {
  const base = siteBase();
  const url = `${base}/services`;
  const list = {
    "@type": "ItemList",
    "@id": `${url}#services`,
    name: "Services of We3vision",
    numberOfItems: ALL.length,
    itemListElement: ALL.map((s, i) => ({ "@type": "ListItem", position: i + 1, item: serviceNode({ path: s.href, name: s.name }) })),
  };
  return [
    organizationRef(),
    websiteNode(),
    breadcrumbNode(url, [{ name: "Home", url: `${base}/` }, { name: "Services", url }]),
    webPageNode({ url, type: "CollectionPage" as const, name: TITLE, description: DESCRIPTION, mainEntityId: list["@id"] }),
    list,
  ];
}
