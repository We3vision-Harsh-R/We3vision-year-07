import { PAGES, type PageSlug } from "@/lib/cms/pages";
import { getPublishedPage } from "@/lib/cms/queries";

// Every plan with a price that is on a page of the website (the "Plans & pricing" section of a service page, edited in Admin > Pages), collected in
// one list for the Pricing page. Nothing here is typed by hand: a price changed in the admin panel changes here and in the structured data.

export type PricePlan = {
  page: string; // the service the plan belongs to, e.g. "Graphic Design"
  path: string; // the page address, e.g. /graphics
  name: string;
  tag: string;
  summary: string;
  priceNote: string;
  price: string; // as shown, e.g. ₹9,999
  amount: number | null; // 9999, or null when the price is "Let's talk"
  period: string;
  features: string[]; // included
  delivery: string;
};

const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
/** "₹14,999" -> 14999; "Let's talk" -> null */
export const amountOf = (price: string): number | null => {
  const m = price.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
};

export async function getAllPlans(): Promise<PricePlan[]> {
  // only the pages whose built-in content has a plans section are read (give another page a plans section in its built-in content and it is listed here)
  const slugs = (Object.keys(PAGES) as PageSlug[]).filter((slug) => PAGES[slug].defaultContent.sections.some((sec) => sec.type === "plans"));
  const views = await Promise.all(slugs.map((slug) => getPublishedPage(slug).then((v) => ({ slug, v })).catch(() => null)));
  const out: PricePlan[] = [];
  for (const item of views) {
    if (!item) continue;
    const def = PAGES[item.slug];
    for (const sec of item.v.content.sections) {
      if (sec.type !== "plans") continue;
      const plans = Array.isArray(sec.data.plans) ? (sec.data.plans as Record<string, unknown>[]) : [];
      for (const p of plans) {
        const price = s(p.price);
        if (!s(p.name) || !price) continue;
        out.push({
          page: def.title,
          path: def.path,
          name: s(p.name),
          tag: s(p.tag),
          summary: s(p.summary),
          priceNote: s(p.priceNote),
          price,
          amount: amountOf(price),
          period: s(p.period),
          features: s(p.features)
            .split("\n")
            .map((l) => l.trim())
            .filter((l) => l && !l.startsWith("- ")),
          delivery: s(p.delivery),
        });
      }
    }
  }
  return out;
}
