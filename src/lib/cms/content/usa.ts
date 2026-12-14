import type { PageSection } from "../pages";
import { build, RELATED } from "./tech";

// SOFTWARE DEVELOPMENT FOR USA BUSINESSES (/software-development-company-usa), added so people in the USA (on Google or asking an AI assistant for
// offshore / India software development) have one page that answers them. Honest by design: We3vision is in Surat, India, has NO office in the USA and
// the page says so. No prices, numbers, clients, ratings or rankings are invented. Words in *stars* are highlighted.
// This is what visitors see until someone publishes a version from the admin panel.

export const USA_SEO = {
  title: "Offshore Software Development for USA | We3vision",
  description: "Hire a software development company in India for your US business: web, mobile app, AI and Shopify work, delivered remotely from Surat by We3vision.",
};

const CARDS = [
  { title: "Web development\nfor US businesses", description: RELATED.web.description, href: "/webdev" },
  { title: "Mobile app\ndevelopment", description: RELATED.mobile.description, href: "/mobile" },
  { title: "AI development\nand automation", description: RELATED.ai.description, href: "/ai" },
  { title: "Custom software\ndevelopment", description: "Software built around the way your team works: portals, ERP, CRM and API integrations.", href: "/software-development-services" },
  { title: "Shopify\ndevelopment", description: "Online stores, themes and apps on Shopify, with the features your store needs.", href: "/shopify-development-company" },
  { title: "UI/UX design", description: "Research, wireframes, prototypes and design systems for websites and apps.", href: "/ui-ux-design" },
];

const BASE = build({
  seo: USA_SEO,
  hero: {
    chip: "For USA businesses",
    heading: "Software Development\nFor USA Companies",
    text: "We3vision is a software development company in Surat, India, that works remotely with businesses in the United States. One team builds websites, mobile apps, AI, custom software, Shopify stores and UI/UX design.",
  },
  story:
    "US companies that search for an *offshore software development company* or want to *hire developers in India* usually need two things: work they can follow, and a team that answers clearly. *We3vision Private Limited* was founded in Surat, India, in 2019 and builds websites, mobile apps, AI solutions and custom software.\n\nWe do not have an office in the United States, and we say so up front. We work remotely: we agree the scope and plan with you, build in short rounds you can review, and share updates by call, message and email.\n\nIndia is *9.5 to 12.5 hours ahead* of US time zones, depending on where you are and the season, so we agree a time for calls before the project starts. We have worked with clients from the USA, Canada, the UK, Germany, the UAE, Singapore and Australia.",
  services: {
    heading: "Services For\nUS Businesses",
    intro: "Open a service to see what we build, how we work and the questions people ask.",
    cards: CARDS,
  },
  process: {
    heading: "How Remote Work\nWith Us Goes",
    intro: "A clear path from the first call to a product that is live.",
    items: [
      { title: "First call", text: "We learn about your business, users and goal, at a time that works for your time zone.", points: "Goals and users\nA time for calls" },
      { title: "Scope and plan", text: "We write down what the first version includes, the stages and the deliverables, and you approve it before work starts.", points: "Written scope\nStages and deliverables" },
      { title: "Design and build", text: "We design first, then develop in short rounds you can review, so changes are cheap.", points: "Prototypes\nReviews in short rounds" },
      { title: "Test and launch", text: "We test on real devices, fix problems and help you go live.", points: "Testing\nLaunch support" },
      { title: "Support", text: "We stay on hand for updates, fixes and new features after launch.", points: "Updates and fixes\nNew features" },
    ],
  },
  tools: { heading: "Technologies We\nBuild With", items: "React.js\nVue.js\nAngular\nNode.js\nLaravel\nPHP\nWordPress\nShopify\nKotlin\nSwift\nFlutter\nReact Native\nPython\nTensorFlow\nOpenAI\nUnity\nUnreal Engine\nPostgreSQL\nMongoDB\nDocker" },
  why: {
    heading: "Why US Teams\nWork With Us",
    items: [
      { title: "One team", description: "Web, apps, AI, design and software come from one company, so nothing is lost between vendors." },
      { title: "Since 2019", description: "We3vision has built digital products from Surat, India, since 2019." },
      { title: "Clear communication", description: "An agreed plan, regular updates and reviews you can see." },
      { title: "Time zone planning", description: "Call times are agreed before the project starts." },
    ],
  },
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
  faq: [
    { question: "Can a US business hire We3vision for software development?", answer: "Yes. We3vision is a software development company in Surat, India, and works remotely with businesses in the United States on websites, mobile apps, AI, custom software, Shopify and UI/UX design." },
    { question: "Does We3vision have an office in the USA?", answer: "No. The head office is in Surat, Gujarat, India, and a second office is in Marburg, Germany. Work for US clients is done remotely." },
    { question: "How do you handle the time difference with the USA?", answer: "India is 9.5 to 12.5 hours ahead of US time zones, depending on the zone and daylight saving time. We agree call times before the project starts and share written updates in between." },
    { question: "Why choose offshore software development in India?", answer: "You get a full team for design, development and support without hiring each role yourself. What matters most is a written scope, regular reviews and clear answers, so compare companies on those." },
    { question: "How much does a project cost?", answer: "It depends on the scope. The Pricing page shows plans and starting prices in Indian rupees, and we give an exact quote after a short call." },
    { question: "Which technologies do you work with?", answer: "React.js, Vue.js, Angular, Node.js, Laravel, PHP, WordPress, Shopify, Kotlin, Swift, Flutter, React Native, Python, TensorFlow, OpenAI, Unity, Unreal Engine, PostgreSQL, MongoDB and Docker." },
    { question: "Can you take over or improve an existing website or app?", answer: "Yes. Share the current product and what is wrong with it, and we will suggest whether to improve it or rebuild it." },
    { question: "How do I start?", answer: "Send a message through the contact form, or write to info@we3vision.com with your goal and timeline. We will suggest a scope and the next step." },
  ],
  related: [RELATED.web, RELATED.mobile, RELATED.ai],
  cta: { heading: "Have A Project\nIn The USA?", text: "Tell us about it. We will suggest a scope, a plan and the next step.", button: "Get a free quote" },
});

// the cards of the first "services" block link to their pages (build() leaves the links of that block empty)
const first = BASE.findIndex((s) => s.type === "services");
export const USA_SECTIONS: PageSection[] = BASE.map((s, i) =>
  i === first ? { ...s, data: { ...s.data, cards: CARDS.map((c) => ({ ...c, fit: "", problems: "", outcomes: "" })) } } : s,
);
