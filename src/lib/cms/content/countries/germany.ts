import { countryPage } from "./shared";

export default countryPage({
  seo: { title: "Software Development with a Marburg Contact | We3vision", description: "Web, app, AI and AR/VR development for German businesses, with an office in Marburg and a development team in India." },
  chip: "Office in Marburg",
  heading: "Software Development\nFor German Businesses",
  text: "We3vision offers German businesses an office in Marburg and a development team in Surat, India: websites, mobile apps, AI, custom software and AR/VR.",
  story: "A German company that wants development capacity from India usually asks first about documentation and data protection. *We3vision Private Limited* answers with a written scope, a data processing contract before access to personal data, and an office at *Zum Lahnberg 64, 35037 Marburg*.\n\nThe team, founded in Surat in 2019, is 3.5 hours ahead of Germany in summer and 4.5 in winter, so most of the German morning is shared.\n\nOur privacy page for Germany is available in German and English.\n\nFor an offer we need the goal of the system, the users, the interfaces to existing software, the data categories involved and any internal rules of your IT department. A first draft in bullet points is enough.",
  services: { heading: "Engineering For\nGerman Companies", intro: "Software, data and visualisation work.", cards: [
    ["software", "Internal systems and interfaces between the tools a company already runs."],
    ["vr", "3D visualisation, virtual showrooms and training in VR with Unity or Unreal Engine."],
    ["ai", "Document understanding and process automation, with the data flow written down."],
    ["web", "Company websites with the consent and legal notice pages a German site needs."],
    ["mobile", "Apps for customers, service technicians or internal use."],
  ] },
  process: { heading: "Documented\nStep By Step", intro: "What is agreed is written.", steps: [
    ["Requirements", "We collect requirements and open points in one document both sides can edit.", "Requirements\nOpen points"],
    ["Data protection", "Before we see personal data, the processing contract and the measures are agreed.", "Contract\nMeasures"],
    ["Specification", "Screens, interfaces and acceptance points are described before development.", "Screens and interfaces\nAcceptance"],
    ["Iterations", "Results are shown regularly and checked against the specification.", "Demos\nChecks"],
    ["Handover", "Code, documentation and access are handed over after acceptance.", "Documentation\nAccess"],
  ] },
  tools: ["Unity", "Unreal Engine", "Python", "Node.js", "Angular", "React.js", "PostgreSQL", "Docker"],
  why: { heading: "Reasons German Firms\nConsider Us", items: [
    ["An address in Germany", "A We3vision office in Marburg."],
    ["Morning overlap", "Questions are answered while your day is running."],
    ["3D and VR experience", "Including projects shown on our metaverse page for mining and road work."],
    ["Privacy in writing", "A published German privacy page and a processing contract."],
  ] },
  industries: { heading: "Fields We Can\nSupport", intro: "Examples.", items: [
    ["Manufacturing", "Product configurators, service apps and interfaces to existing systems."],
    ["Construction and engineering", "3D models and walkthroughs for planning and customers."],
    ["Mining and heavy industry", "Training and process simulation in VR."],
    ["Education and research", "Learning platforms and interactive visualisations."],
  ] },
  faq: [
    ["Where is your German office?", "At Zum Lahnberg 64, 35037 Marburg. The development team is in Surat, India."],
    ["How is GDPR (DSGVO) handled?", "We sign a data processing contract before access to personal data and use EU Standard Contractual Clauses for access from India. Our Privacy Policy for Germany describes the measures."],
    ["What is the time difference?", "India is 3.5 hours ahead in summer and 4.5 hours ahead in winter."],
    ["Can you build VR training or 3D showrooms?", "Yes, with Unity, Unreal Engine or in the browser."],
    ["How are requirements agreed?", "In a written specification with acceptance points, changed only by agreement."],
    ["Which factors determine the effort?", "Interfaces to existing systems, roles and rights, data migration, documentation requirements and the depth of 3D content where VR or AR is involved."],
    ["How is a project started?", "With a short requirements stage that ends in a specification, so that effort and acceptance are clear before development."],
    ["Which documents do we receive at the end?", "The source code, a description of the setup and the interfaces, and the access data, as agreed in the specification."],
  ],
  cta: ["A Project For A\nGerman Company?", "Describe it in a few lines. We reply with our questions."],
  privacy: "/privacy-policy-germany",
});
