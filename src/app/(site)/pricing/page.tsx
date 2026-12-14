import type { Metadata } from "next";
import { HomeCta, HomePageHero, HomeShell } from "@/components/site/home/home-chrome";
import { JsonLd } from "@/components/site/json-ld";
import { SmartLink } from "@/components/site/smart-link";
import { getAllPlans, type PricePlan } from "@/lib/pricing";
import { breadcrumbNode, organizationRef, serviceNode, siteBase, webPageNode, websiteNode } from "@/lib/seo/schema";
import { SHARE_IMAGE } from "@/lib/share-image";
import "@/styles/home.css";
import "@/styles/pricing.css";

// The Pricing page: every plan with a price that is on a page of the website, in one place, as plain text that works without JavaScript or a login,
// with Offer structured data (price and currency) for search engines and AI agents. The plans come from lib/pricing.ts (the pages themselves).
// The prices are a starting point, as each page says: an exact quote is shared after a short call.
export const revalidate = 3600;

const TITLE = "Pricing: Plans and Starting Prices | We3vision";
const DESCRIPTION = "Plans and starting prices of We3vision services in Indian rupees (INR), such as graphic design and brand identity. An exact quote is shared after a short call.";
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/pricing" },
  openGraph: { type: "website", url: "/pricing", locale: "en_IN", title: TITLE, description: DESCRIPTION, images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [SHARE_IMAGE.url] },
};

const unit = (period: string) => (/month/i.test(period) ? "MON" : /year/i.test(period) ? "ANN" : undefined);
const slugOf = (s: string) => s.toLowerCase().replace(/\W+/g, "-");

function offerNode(base: string, p: PricePlan) {
  return {
    "@type": "Offer",
    "@id": `${base}/pricing#${slugOf(p.path)}-${slugOf(p.name)}`,
    name: `${p.name}: ${p.page}`,
    description: p.summary || p.tag || undefined,
    url: `${base}${p.path}`,
    priceCurrency: "INR",
    availability: "https://schema.org/InStock",
    ...(p.amount !== null
      ? {
          price: String(p.amount),
          priceSpecification: { "@type": "UnitPriceSpecification", price: p.amount, priceCurrency: "INR", ...(unit(p.period) ? { unitCode: unit(p.period) } : {}), ...(/starting/i.test(p.priceNote) ? { minPrice: p.amount } : {}) },
        }
      : {}),
    itemOffered: serviceNode({ path: p.path, name: p.page }),
    seller: organizationRef(),
  };
}

export default async function PricingPage() {
  const plans = await getAllPlans();
  const base = siteBase();
  const url = `${base}/pricing`;
  const pages = [...new Set(plans.map((p) => p.path))];
  const priced = plans.filter((p) => p.amount !== null);
  return (
    <HomeShell>
      <JsonLd
        graph={[
          organizationRef(),
          websiteNode(),
          breadcrumbNode(url, [{ name: "Home", url: `${base}/` }, { name: "Pricing", url }]),
          webPageNode({ url, type: "CollectionPage", name: TITLE, description: DESCRIPTION }),
          ...priced.map((p) => offerNode(base, p)),
        ]}
      />
      <HomePageHero label="Pricing" line="Plans and starting prices in Indian rupees. Each one is a starting point: after a short call we share an exact quote for your work.">
        <em>Clear prices,</em> no surprises
      </HomePageHero>

      {pages.length === 0 ? (
        <section className="prc-grp">
          <div className="hb2-wrap">
            <p className="prc-empty">Prices depend on the work. Tell us what you need and we will send a quote.</p>
          </div>
        </section>
      ) : (
        pages.map((path) => {
          const rows = plans.filter((p) => p.path === path);
          const id = `prc-${slugOf(path)}`;
          return (
            <section key={path} className="prc-grp" aria-labelledby={id}>
              <div className="hb2-wrap">
                <h2 id={id}>
                  <SmartLink href={path}>{rows[0].page}</SmartLink>
                </h2>
                <ul className="prc-list">
                  {rows.map((p) => (
                    <li key={p.name} className="prc-card">
                      <h3>{p.name}</h3>
                      {p.tag && <p className="prc-tag">{p.tag}</p>}
                      <p className="prc-price">
                        {p.priceNote && <span>{p.priceNote}</span>} <strong>{p.price}</strong> {p.period && <span>{p.period}</span>}
                      </p>
                      {p.summary && <p>{p.summary}</p>}
                      {p.features.length > 0 && (
                        <ul className="prc-f">
                          {p.features.map((f) => (
                            <li key={f}>{f}</li>
                          ))}
                        </ul>
                      )}
                      {p.delivery && <p className="prc-del">{p.delivery}</p>}
                    </li>
                  ))}
                </ul>
                <p className="prc-more">
                  <SmartLink href={path}>See {rows[0].page} in full</SmartLink> · <SmartLink href="/contact">Ask for a quote</SmartLink>
                </p>
              </div>
            </section>
          );
        })
      )}

      <HomeCta />
    </HomeShell>
  );
}
