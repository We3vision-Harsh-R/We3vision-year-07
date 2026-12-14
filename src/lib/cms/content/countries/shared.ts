import type { PageSection } from "../../pages";
import { build, RELATED } from "../tech";

// One layout for every country page (/software-development-company-<country>); the words of each country are in the file next to this one.
// Rules (seo plan): real facts only, no office that does not exist, no client, price, payment term or legal promise the owner has not confirmed.
// Every country writes its own services, steps, reasons, industries and questions, so the pages do not repeat each other.

const SERVICES = {
  web: ["Web development", "/webdev"],
  mobile: ["Mobile apps", "/mobile"],
  ai: ["AI development", "/ai"],
  software: ["Custom software", "/software-development-services"],
  shopify: ["Shopify stores", "/shopify-development-services"],
  wordpress: ["WordPress sites", "/custom-wordpress-development-services"],
  crm: ["Custom CRM", "/crm"],
  uiux: ["UI/UX design", "/ui-ux-design"],
  brand: ["Brand identity", "/brand-identity"],
  vr: ["AR, VR and 3D", "/metaverse"],
} as const;

export type CountryData = {
  seo: { title: string; description: string };
  chip: string;
  heading: string;
  text: string;
  story: string;
  services: { heading: string; intro: string; cards: [keyof typeof SERVICES, string][] };
  process: { heading: string; intro: string; steps: [string, string, string][] };
  tools: string[];
  why: { heading: string; items: [string, string][] };
  industries: { heading: string; intro: string; items: [string, string][] };
  faq: [string, string][];
  cta: [string, string];
  /** the privacy policy page written for this market */
  privacy: string;
};

export function countryPage(d: CountryData): { seo: CountryData["seo"]; sections: PageSection[] } {
  const cards = d.services.cards.map(([key, description]) => ({ title: SERVICES[key][0], description, href: SERVICES[key][1] as string }));
  const base = build({
    seo: d.seo,
    hero: { chip: d.chip, heading: d.heading, text: d.text },
    story: d.story,
    services: { heading: d.services.heading, intro: d.services.intro, cards },
    process: { heading: d.process.heading, intro: d.process.intro, items: d.process.steps.map(([title, text, points]) => ({ title, text, points })) },
    tools: { heading: "Technologies We\nUse", items: d.tools.join("\n") },
    why: { heading: d.why.heading, items: d.why.items.map(([title, description]) => ({ title, description })) },
    industries: { heading: d.industries.heading, intro: d.industries.intro, items: d.industries.items.map(([name, description]) => ({ name, description })) },
    faq: d.faq.map(([question, answer]) => ({ question, answer })),
    // the people, the work and the privacy page of this market: what a buyer checks before writing
    related: [
      { title: "Meet The\nTeam", description: "Who we are, where we work and how the company started.", href: "/about" },
      { title: "See Our\nWork", description: "Projects and design work from our portfolio.", href: "/portfolio" },
      { title: "Privacy For\nYour Country", description: "How personal data is handled on your project.", href: d.privacy },
      RELATED.software,
    ],
    cta: { heading: d.cta[0], text: d.cta[1], button: "Get a written scope" },
  });
  // the cards of the first "services" block link to their pages (build() leaves the links of that block empty)
  const first = base.findIndex((s) => s.type === "services");
  return { seo: d.seo, sections: base.map((s, i) => (i === first ? { ...s, data: { ...s.data, cards: cards.map((c) => ({ ...c, fit: "", problems: "", outcomes: "" })) } } : s)) };
}
