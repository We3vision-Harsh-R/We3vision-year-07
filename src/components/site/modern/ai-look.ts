// Which pages use the design of the AI page for the sections below the first screen (the head with the italic last line, glass cards, the pill
// process, the reasons, the FAQ, the tags, the industries, the story, the contact head; styles .aip-* in styles/ai-page.css). The first screen of each page
// stays its own. Owner, 2026-11-21: the service pages get this look one page at a time, starting with the Web Development page.
// "ai" is the page the look was made for (it also keeps its four hand-drawn pictures in "What we build").

const AI_LOOK: ReadonlySet<string> = new Set(["ai", "webdev", "mobile", "crm", "ui-ux-design", "3d-modeling", "animation", "game", "shopify-plugin", "metaverse"]);

export const aiLook = (page?: string): boolean => page !== undefined && AI_LOOK.has(page);
