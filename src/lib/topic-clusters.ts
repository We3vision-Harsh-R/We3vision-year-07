// Topic clusters: each core service page is the pillar of a few articles. The page lists its articles and each article links back to its service.
// Add an article: its address and a short title in the cluster it belongs to. Student articles are deliberately not listed (they stay in their own section).

type Cluster = { path: string; label: string; posts: [slug: string, title: string][] };

export const CLUSTERS: Cluster[] = [
  { path: "/software-development-services", label: "Custom software development", posts: [
    ["in-house-vs-agency-vs-freelancer", "In-house developer, agency or freelancer?"],
    ["questions-to-ask-a-software-company-before-hiring", "Questions to ask a software company before you sign"],
    ["how-long-does-a-website-or-app-take-to-build", "How long does a website or app take to build?"],
    ["business-process-automation-connect-your-crm-email-and-erp", "Connecting your CRM, e-mail and ERP"],
  ] },
  { path: "/webdev", label: "Web development", posts: [
    ["how-much-does-a-business-website-cost-what-really-changes-the-price", "What changes the price of a business website?"],
    ["rebuild-or-repair-an-old-website", "Rebuild or repair an old website?"],
    ["next-js-vs-wordpress-which-is-right-for-your-business-website", "Next.js or WordPress for your website?"],
    ["core-web-vitals-how-to-make-your-website-fast-and-rank-higher", "Core Web Vitals: a faster website"],
    ["website-security-checklist-12-things-every-business-site-needs", "Website security checklist"],
  ] },
  { path: "/mobile", label: "Mobile app development", posts: [
    ["native-or-cross-platform-app", "Native or cross-platform app?"],
    ["how-long-does-a-website-or-app-take-to-build", "How long does a website or app take to build?"],
  ] },
  { path: "/ai", label: "AI development", posts: [
    ["ai-for-small-business-where-to-start", "AI for a small business: where to start"],
    ["how-ai-can-automate-business-processes", "How AI automates business processes"],
    ["rag-explained-let-ai-answer-from-your-own-documents", "RAG: AI that answers from your documents"],
    ["ai-customer-support-automation-a-practical-business-guide", "AI customer support automation"],
    ["ai-document-processing-a-practical-business-guide", "AI document processing"],
  ] },
  { path: "/crm", label: "Custom CRM development", posts: [
    ["custom-crm-vs-ready-made-crm-which-pays-off", "Custom CRM or ready-made CRM?"],
    ["business-process-automation-connect-your-crm-email-and-erp", "Connecting your CRM, e-mail and ERP"],
  ] },
  { path: "/shopify-development-services", label: "Shopify development", posts: [
    ["shopify-vs-woocommerce-which-platform-should-you-choose", "Shopify or WooCommerce?"],
    ["how-to-increase-online-store-sales-12-practical-ways", "12 ways to increase online store sales"],
  ] },
  { path: "/custom-woocommerce-development", label: "WooCommerce development", posts: [
    ["shopify-vs-woocommerce-which-platform-should-you-choose", "Shopify or WooCommerce?"],
    ["how-to-increase-online-store-sales-12-practical-ways", "12 ways to increase online store sales"],
  ] },
  { path: "/custom-wordpress-development-services", label: "WordPress development", posts: [
    ["wordpress-plugin-development-when-a-custom-plugin-makes-sense", "When does a custom WordPress plugin make sense?"],
    ["next-js-vs-wordpress-which-is-right-for-your-business-website", "Next.js or WordPress?"],
  ] },
  { path: "/headless-cms-development-services", label: "Headless CMS development", posts: [["headless-cms-explained-faster-more-flexible-websites", "Headless CMS explained"]] },
  { path: "/ui-ux-design", label: "UI/UX design", posts: [
    ["what-is-uiux-design-and-why-does-it-matter-for-businesses", "What is UI/UX design?"],
    ["wireframe-prototype-or-mockup-what-is-the-difference", "Wireframe, prototype or mockup?"],
    ["design-systems-why-growing-businesses-need-one", "Why growing businesses need a design system"],
    ["accessibility-in-web-design-a-practical-guide-for-businesses", "Accessibility in web design"],
  ] },
  { path: "/brand-identity", label: "Brand identity design", posts: [["how-to-build-a-brand-identity-logo-colours-and-voice", "How to build a brand identity"]] },
  { path: "/metaverse", label: "AR, VR and metaverse development", posts: [
    ["virtual-showrooms-let-customers-walk-through-your-products-online", "Virtual showrooms"],
    ["ar-and-vr-for-business-real-use-cases-that-work-today", "AR and VR use cases for business"],
    ["ar-vs-vr-vs-mr-vs-xr-a-simple-explanation", "AR, VR, MR and XR explained"],
  ] },
  { path: "/3d-modeling", label: "3D modeling", posts: [["3d-product-modelling-why-3d-visuals-sell-better-online", "Why 3D product visuals sell"]] },
  { path: "/animation", label: "2D and 3D animation", posts: [["2d-and-3d-animation-for-marketing-formats-and-when-to-use-them", "2D and 3D animation for marketing"]] },
  { path: "/seo", label: "SEO and AEO", posts: [
    ["on-page-seo-checklist-for-business-websites", "On-page SEO checklist"],
    ["local-seo-for-indian-businesses-how-to-rank-in-your-city", "Local SEO: rank in your city"],
  ] },
];

/** the articles of a service page */
export const postsFor = (path: string) => CLUSTERS.find((c) => c.path === path)?.posts ?? [];
/** the service pages an article belongs to */
export const servicesFor = (slug: string) => CLUSTERS.filter((c) => c.posts.some(([s]) => s === slug)).map((c) => ({ href: c.path, label: c.label }));
