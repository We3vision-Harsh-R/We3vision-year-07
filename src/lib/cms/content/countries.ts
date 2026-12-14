import type { PageSection } from "../pages";
import { build, RELATED } from "./tech";

// COUNTRY PAGES (/software-development-company-uk, -australia, -canada, -germany, -france, -new-zealand; the USA one is usa.ts). One page per market,
// each with its own text (copy pages with only the country name changed are treated as doorway pages by Google). Honest by design: the team is in Surat,
// India; the only other office is Marburg, Germany; past clients are named only for the countries the website already names (USA, Canada, UK, Germany,
// UAE, Singapore, Australia: NOT France or New Zealand). No prices, numbers, ratings, rankings or legal compliance claims are invented.
// This is what visitors see until someone publishes a version from the admin panel.

type Qa = { question: string; answer: string };
type Item = { title: string; description: string };
type Country = {
  seo: { title: string; description: string };
  chip: string;
  heading: string;
  text: string;
  story: string;
  services: { heading: string; intro: string; keys: ServiceKey[] };
  process: { heading: string; first: string };
  why: { heading: string; items: Item[] };
  faq: Qa[];
  cta: { heading: string; text: string };
};

const SERVICES = {
  web: { title: "Web design and\ndevelopment", description: RELATED.web.description, href: "/webdev" },
  mobile: { title: "Mobile app\ndevelopment", description: RELATED.mobile.description, href: "/mobile" },
  ai: { title: "AI development\nand automation", description: RELATED.ai.description, href: "/ai" },
  software: { title: "Custom software\ndevelopment", description: "Software built around the way your team works: portals, ERP, CRM and API integrations.", href: "/software-development-services" },
  shopify: { title: "Shopify\ndevelopment", description: "Online stores, themes and apps on Shopify, with the features your store needs.", href: "/shopify-development-company" },
  wordpress: { title: "WordPress\ndevelopment", description: "Custom WordPress websites, themes and plugins that your team can edit itself.", href: "/custom-wordpress-development-services" },
  uiux: { title: "UI/UX design", description: "Research, wireframes, prototypes and design systems for websites and apps.", href: "/ui-ux-design" },
  crm: { title: "CRM\ndevelopment", description: "Custom CRM software that keeps customer data in one place and automates the daily work.", href: "/crm" },
  metaverse: { title: "AR, VR and\nmetaverse", description: "VR and AR experiences, 3D showrooms and real-time 3D for the web.", href: "/metaverse" },
  brand: { title: "Brand and\nidentity design", description: "Logo, visual identity, brand guidelines and brand kits.", href: "/brand-identity" },
} as const;
type ServiceKey = keyof typeof SERVICES;

const TOOLS = "React.js\nVue.js\nAngular\nNode.js\nLaravel\nPHP\nWordPress\nShopify\nKotlin\nSwift\nFlutter\nReact Native\nPython\nTensorFlow\nOpenAI\nUnity\nUnreal Engine\nPostgreSQL\nMongoDB\nDocker";

function page(c: Country): { seo: Country["seo"]; sections: PageSection[] } {
  const cards = c.services.keys.map((k) => ({ ...SERVICES[k] }));
  const base = build({
    seo: c.seo,
    hero: { chip: c.chip, heading: c.heading, text: c.text },
    story: c.story,
    services: { heading: c.services.heading, intro: c.services.intro, cards },
    process: {
      heading: c.process.heading,
      intro: "A clear path from the first call to a product that is live.",
      items: [
        { title: "First call", text: c.process.first, points: "Goals and users\nA time for calls" },
        { title: "Scope and plan", text: "We write down what the first version includes, the stages and the deliverables, and you approve it before work starts.", points: "Written scope\nStages and deliverables" },
        { title: "Design and build", text: "We design first, then develop in short rounds you can review, so changes are cheap.", points: "Prototypes\nReviews in short rounds" },
        { title: "Test and launch", text: "We test on real devices, fix problems and help you go live.", points: "Testing\nLaunch support" },
        { title: "Support", text: "We stay on hand for updates, fixes and new features after launch.", points: "Updates and fixes\nNew features" },
      ],
    },
    tools: { heading: "Technologies We\nBuild With", items: TOOLS },
    why: c.why,
    industries: {
      heading: "Industries We\nBuild For",
      intro: "Examples of what our websites, apps, AI and VR can look like.",
      items: [
        { name: "E-commerce", description: "Fast online stores built to help grow your sales." },
        { name: "Healthcare", description: "User-friendly portals for clinics and health startups." },
        { name: "Real estate", description: "Listing platforms with filters, maps, booking and VR walkthroughs." },
        { name: "Education", description: "Learning websites, course portals and student management systems." },
        { name: "Finance", description: "Web apps for fintech and transaction platforms." },
      ],
    },
    faq: c.faq,
    related: [RELATED.web, RELATED.mobile, RELATED.ai],
    cta: { ...c.cta, button: "Get a free quote" },
  });
  // the cards of the first "services" block link to their pages (build() leaves the links of that block empty)
  const first = base.findIndex((s) => s.type === "services");
  return { seo: c.seo, sections: base.map((s, i) => (i === first ? { ...s, data: { ...s.data, cards: cards.map((x) => ({ ...x, fit: "", problems: "", outcomes: "" })) } } : s)) };
}

export const UK = page({
  seo: {
    title: "Software Development Company for UK & London | We3vision",
    description: "Offshore software, web and app development for UK and London businesses, delivered remotely from Surat, India. Websites, mobile apps, AI, Shopify.",
  },
  chip: "For UK and London businesses",
  heading: "Software Development\nFor UK Businesses",
  text: "We3vision is a software development company in Surat, India, working remotely with businesses in London and across the United Kingdom on websites, mobile apps, AI, custom software and online stores.",
  story:
    "Small businesses, agencies and start-ups in *London and across the UK* often look for a development partner abroad when local capacity is full or the project needs more than one skill. *We3vision Private Limited*, founded in Surat, India, in 2019, brings design, development and support into one team.\n\nIndia is only *4.5 hours ahead of the UK in summer and 5.5 hours in winter*, so your morning overlaps with our afternoon and you can talk to the team live.\n\nWe do not have a UK office: the work is done remotely from India. We have worked with clients from the United Kingdom, and if your product handles personal data, tell us at the start so your UK GDPR requirements are part of the written scope.",
  services: { heading: "Services For\nUK Companies", intro: "Open a service to see what we build, how we work and the questions people ask.", keys: ["web", "wordpress", "shopify", "mobile", "software", "uiux"] },
  process: { heading: "How We Work\nWith UK Teams", first: "We learn about your business and goal on a call in your morning." },
  why: {
    heading: "Why UK Businesses\nOutsource To Us",
    items: [
      { title: "Daily overlap", description: "A small time difference means questions are answered the same working day." },
      { title: "White-label friendly scope", description: "Agencies can share a brief and get a clear written scope back." },
      { title: "One team", description: "Design, front end, back end and support come from one company." },
      { title: "Since 2019", description: "We3vision has built digital products from Surat, India, since 2019." },
    ],
  },
  faq: [
    { question: "Can a London business outsource web development to We3vision?", answer: "Yes. We3vision works remotely from Surat, India, with businesses in London and across the UK on websites, web apps, online stores and mobile apps." },
    { question: "What is the time difference between India and the UK?", answer: "India is 4.5 hours ahead of the UK during British Summer Time and 5.5 hours ahead in winter." },
    { question: "Do you have an office in the UK?", answer: "No. The head office is in Surat, Gujarat, India, and a second office is in Marburg, Germany." },
    { question: "Can UK agencies use We3vision as a development partner?", answer: "Yes. Share the brief and we reply with a scope, stages and questions, so you know what will be built before work starts." },
    { question: "How much does a website cost?", answer: "It depends on the pages, features and design. The Pricing page shows plans and starting prices in Indian rupees, and we give an exact quote after a short call." },
    { question: "How do we get started?", answer: "Use the contact form or write to info@we3vision.com with your goal and timeline, and we will suggest the next step." },
  ],
  cta: { heading: "Have A Project\nIn The UK?", text: "Tell us about it. We will suggest a scope, a plan and the next step." },
});

export const AUSTRALIA = page({
  seo: {
    title: "Software & App Development for Australia | We3vision",
    description: "Web, mobile app, AI and custom software development for Australian businesses, delivered remotely by We3vision from Surat, India. Get a free quote.",
  },
  chip: "For Australian businesses",
  heading: "App And Web Development\nFor Australia",
  text: "We3vision builds websites, mobile apps, AI and custom software for businesses in Australia, working remotely from Surat, India.",
  story:
    "Australian businesses in *Sydney, Melbourne, Brisbane, Perth* and elsewhere look for developers in India when they want an app, an online store or internal software without building a full in-house team. *We3vision Private Limited*, founded in Surat in 2019, designs and develops these as one team.\n\nAustralia is *2.5 to 5.5 hours ahead of India*, depending on your state and daylight saving, so your afternoon overlaps with our working day.\n\nWe have no office in Australia and work remotely. We have worked with clients from Australia.",
  services: { heading: "Services For\nAustralian Teams", intro: "Open a service to see what we build and how we work.", keys: ["mobile", "web", "shopify", "software", "crm", "ai"] },
  process: { heading: "How We Work\nWith Australia", first: "We learn about your business and goal on a call in your afternoon." },
  why: {
    heading: "Why Australian Firms\nChoose Us",
    items: [
      { title: "Afternoon calls", description: "Your afternoon meets our morning and midday, so calls are easy to plan." },
      { title: "Apps and stores", description: "Android, iOS, cross-platform apps and Shopify or WooCommerce stores." },
      { title: "Written scope", description: "You know what is included before development starts." },
      { title: "Support after launch", description: "Updates, fixes and new features once you are live." },
    ],
  },
  faq: [
    { question: "Can an Australian business hire app developers from We3vision?", answer: "Yes. We3vision builds Android, iOS and cross-platform apps for Australian businesses, working remotely from Surat, India." },
    { question: "What is the time difference between Australia and India?", answer: "Australia is between 2.5 and 5.5 hours ahead of India, depending on the state and daylight saving time." },
    { question: "Do you have an office in Australia?", answer: "No. The team is in Surat, India, with a second office in Marburg, Germany. Work for Australian clients is remote." },
    { question: "Can you build a Shopify or WooCommerce store for an Australian shop?", answer: "Yes. We design and build online stores on Shopify and WooCommerce, including themes, features and integrations." },
    { question: "Who owns the project after delivery?", answer: "Agree ownership of code, design and accounts in writing before the project starts, and we include it in the scope." },
    { question: "How do we get started?", answer: "Send your idea through the contact form or to info@we3vision.com and we will reply with questions and a suggested next step." },
  ],
  cta: { heading: "Building Something\nIn Australia?", text: "Tell us about your project. We will suggest a scope and a plan." },
});

export const CANADA = page({
  seo: {
    title: "Software Development Company for Canada | We3vision",
    description: "Custom software, web, mobile app and AI development for Canadian businesses, delivered remotely from Surat, India by We3vision. Get a free quote.",
  },
  chip: "For Canadian businesses",
  heading: "Custom Software\nFor Canadian Businesses",
  text: "We3vision develops custom software, websites, mobile apps and AI tools for businesses in Canada, working remotely from Surat, India.",
  story:
    "Companies in *Toronto, Vancouver, Montreal, Calgary* and other Canadian cities often need software that fits their own process: a customer portal, a CRM, an internal tool or an app. *We3vision Private Limited*, founded in Surat, India, in 2019, plans and builds it with you.\n\nIndia is *8 to 13.5 hours ahead* of Canadian time zones, so we agree call times first and keep written updates in between: work can move while your day is over.\n\nWe do not have an office in Canada. We have worked with clients from Canada.",
  services: { heading: "Services For\nCanadian Companies", intro: "Open a service to see what we build and how we work.", keys: ["software", "crm", "web", "mobile", "ai", "uiux"] },
  process: { heading: "How We Work\nWith Canada", first: "We learn about your process and goal on a call in your morning." },
  why: {
    heading: "Why Canadian Teams\nWork With Us",
    items: [
      { title: "Built for your process", description: "Software shaped around how your team already works." },
      { title: "Work overnight", description: "The time difference lets feedback given in your day be worked on while you rest." },
      { title: "Written updates", description: "Clear notes on what was done and what comes next." },
      { title: "Since 2019", description: "We3vision has built digital products from Surat since 2019." },
    ],
  },
  faq: [
    { question: "Does We3vision develop software for Canadian companies?", answer: "Yes. We3vision builds custom software, websites, apps and AI tools for businesses in Canada, working remotely from Surat, India." },
    { question: "How big is the time difference with Canada?", answer: "India is 8 to 13.5 hours ahead, depending on your province and daylight saving time." },
    { question: "Do you have an office in Canada?", answer: "No. The head office is in Surat, India, and a second office is in Marburg, Germany." },
    { question: "Can you build a CRM or an internal tool?", answer: "Yes. We build custom CRM systems, portals and internal tools and connect them with the software you already use." },
    { question: "Can the software support French and English?", answer: "Multi-language support can be planned into the scope. You provide or approve the wording for each language." },
    { question: "How do we start?", answer: "Describe the problem through the contact form or to info@we3vision.com, and we will suggest a first version." },
  ],
  cta: { heading: "Need Software\nIn Canada?", text: "Tell us where your team slows down. We will suggest a plan." },
});

export const GERMANY = page({
  seo: {
    title: "Software Development for Germany, Marburg | We3vision",
    description: "Web, app, AI and software development for German companies. We3vision has an office in Marburg, Germany, and its development team in Surat, India.",
  },
  chip: "Office in Marburg, Germany",
  heading: "Software Development\nFor German Companies",
  text: "We3vision has an office in Marburg, Germany, and its development team in Surat, India: websites, mobile apps, AI, custom software and VR for companies in Germany.",
  story:
    "German companies that want development capacity from India usually want an address in their own country too. *We3vision Private Limited* has a second office at *Zum Lahnberg 64, 35037 Marburg*, next to its head office and development team in Surat, founded in 2019.\n\nIndia is *3.5 hours ahead of Germany in summer and 4.5 hours in winter*, so most of the German morning overlaps with our afternoon.\n\nWe have worked with clients from Germany. If your project handles personal data, tell us at the start so your GDPR (DSGVO) requirements are part of the written scope.",
  services: { heading: "Services For\nGerman Companies", intro: "Open a service to see what we build and how we work.", keys: ["software", "web", "mobile", "ai", "metaverse", "uiux"] },
  process: { heading: "How We Work\nWith Germany", first: "We learn about your business and goal on a call in your morning." },
  why: {
    heading: "Why German Firms\nTalk To Us",
    items: [
      { title: "Marburg office", description: "A second We3vision office in Germany." },
      { title: "Morning overlap", description: "Most of your morning is our working afternoon." },
      { title: "Industry and 3D work", description: "Software, VR and 3D visualisation, including mining and construction projects." },
      { title: "Written scope", description: "Deliverables and stages agreed before work starts." },
    ],
  },
  faq: [
    { question: "Does We3vision have an office in Germany?", answer: "Yes. The second office is at Zum Lahnberg 64, Marburg, 35037, Germany. The head office and development team are in Surat, India." },
    { question: "What is the time difference between Germany and India?", answer: "India is 3.5 hours ahead during summer time and 4.5 hours ahead in winter." },
    { question: "Do you work in German?", answer: "The website and project communication are in English. If you need German, ask us when you first write so we can tell you what is possible." },
    { question: "Can you build VR or 3D visualisations?", answer: "Yes. We build VR and AR experiences and real-time 3D, with tools such as Unity and Unreal Engine." },
    { question: "How do you handle personal data requirements?", answer: "Tell us which data the product handles and which rules apply to you, and we include the technical requirements in the scope. Legal advice should come from your own adviser." },
    { question: "How can we contact you?", answer: "Use the contact form or write to info@we3vision.com. Please mention that your company is in Germany." },
  ],
  cta: { heading: "A Project\nIn Germany?", text: "Tell us about it. We will suggest a scope, a plan and the next step." },
});

export const FRANCE = page({
  seo: {
    title: "Web & App Development for French Companies | We3vision",
    description: "Offshore web, mobile app, AI and UI/UX development for businesses in France, delivered remotely in English by We3vision from Surat, India.",
  },
  chip: "For businesses in France",
  heading: "Web And App Development\nFor France",
  text: "We3vision designs and builds websites, mobile apps, AI and 3D experiences for companies in France, working remotely in English from Surat, India.",
  story:
    "Start-ups and businesses in *Paris, Lyon, Marseille* and other French cities look for offshore developers when they need a product built and supported by one team. *We3vision Private Limited* was founded in Surat, India, in 2019 and has a second office in Marburg, Germany.\n\nIndia is *3.5 hours ahead of France in summer and 4.5 hours in winter*, which leaves a comfortable overlap every morning.\n\nWe work in English and have no office in France. French content on your website or app can be included when you provide or approve the wording.",
  services: { heading: "Services For\nFrench Companies", intro: "Open a service to see what we build and how we work.", keys: ["web", "mobile", "uiux", "brand", "metaverse", "ai"] },
  process: { heading: "How We Work\nWith France", first: "We learn about your business and goal on a call in your morning." },
  why: {
    heading: "Why Work With\nWe3vision",
    items: [
      { title: "Design and code together", description: "UI/UX, brand and development in one team." },
      { title: "Morning overlap", description: "Your morning is our afternoon." },
      { title: "European office", description: "A second office in Marburg, Germany." },
      { title: "Since 2019", description: "We3vision has built digital products from Surat since 2019." },
    ],
  },
  faq: [
    { question: "Does We3vision work with companies in France?", answer: "Yes, We3vision takes on projects from French businesses and delivers them remotely from Surat, India." },
    { question: "Do you communicate in French?", answer: "No, project communication is in English." },
    { question: "Can the website or app be in French?", answer: "Yes. Multi-language sites and apps can be built; you provide or approve the French wording." },
    { question: "What is the time difference with France?", answer: "India is 3.5 hours ahead during summer time and 4.5 hours ahead in winter." },
    { question: "Do you have an office in France?", answer: "No. The nearest We3vision office is in Marburg, Germany, and the development team is in Surat, India." },
    { question: "How do we get started?", answer: "Write to info@we3vision.com or use the contact form with your goal and timeline." },
  ],
  cta: { heading: "A Project\nIn France?", text: "Tell us about it in English. We will suggest a scope and a plan." },
});

export const NEW_ZEALAND = page({
  seo: {
    title: "Website & App Development for New Zealand | We3vision",
    description: "Websites, online stores, mobile apps and custom software for New Zealand businesses, delivered remotely by We3vision from Surat, India.",
  },
  chip: "For New Zealand businesses",
  heading: "Websites And Apps\nFor New Zealand",
  text: "We3vision builds websites, online stores, mobile apps and custom software for businesses in New Zealand, working remotely from Surat, India.",
  story:
    "Businesses in *Auckland, Wellington, Christchurch* and the rest of New Zealand can have a website, store or app planned, built and supported by one remote team. *We3vision Private Limited* was founded in Surat, India, in 2019.\n\nNew Zealand is *6.5 to 7.5 hours ahead of India*, so your late afternoon meets our morning. Feedback you send in your day can be worked on during ours.\n\nWe have no office in New Zealand. Every project starts with a written scope so both sides know what will be delivered.",
  services: { heading: "Services For\nNew Zealand", intro: "Open a service to see what we build and how we work.", keys: ["web", "shopify", "wordpress", "mobile", "software", "brand"] },
  process: { heading: "How We Work\nWith New Zealand", first: "We learn about your business and goal on a call in your late afternoon." },
  why: {
    heading: "Why Kiwi Businesses\nCan Use Us",
    items: [
      { title: "Next-day progress", description: "Feedback from your day is picked up in ours." },
      { title: "Sites you can edit", description: "WordPress and Shopify builds your team can manage." },
      { title: "One team", description: "Design, development, brand and support together." },
      { title: "Clear scope", description: "Deliverables and stages agreed in writing." },
    ],
  },
  faq: [
    { question: "Can a New Zealand business work with We3vision?", answer: "Yes. We build websites, stores, apps and software for New Zealand businesses remotely from Surat, India." },
    { question: "What is the time difference between New Zealand and India?", answer: "New Zealand is 6.5 hours ahead of India in winter and 7.5 hours ahead during daylight saving time." },
    { question: "Do you have an office in New Zealand?", answer: "No. The team is in Surat, India, with a second office in Marburg, Germany." },
    { question: "Can you redesign our existing website?", answer: "Yes. Share the address and what is not working, and we will suggest whether to improve it or rebuild it." },
    { question: "Will we be able to update the site ourselves?", answer: "Yes. With WordPress, Shopify or an admin panel your team can change content without a developer." },
    { question: "How do we start?", answer: "Use the contact form or write to info@we3vision.com and tell us your goal." },
  ],
  cta: { heading: "A Project In\nNew Zealand?", text: "Tell us about it. We will suggest a scope and the next step." },
});
