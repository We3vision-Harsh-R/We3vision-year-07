// A search result shows about 60 characters of the page title: a longer title is cut in the middle of a word. clampTitle shortens it at the last whole
// word that fits (the full title stays as the heading on the page). Used for the titles of the blog articles and of every page with a long CMS title.
export function clampTitle(title: string, max = 60): string {
  const t = title.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max + 1);
  const at = cut.lastIndexOf(" ");
  const base = (at > 24 ? cut.slice(0, at) : t.slice(0, max)).replace(/[\s,;:–—-]+$/, "");
  return base;
}
