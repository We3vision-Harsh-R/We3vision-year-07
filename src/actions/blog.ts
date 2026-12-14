"use server";

import { after } from "next/server";
import { notifySearchEngines } from "@/lib/seo-ping";
import { revalidatePath } from "next/cache";
import { alertFailure } from "@/lib/alerts";
import { requireArea } from "@/lib/auth";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { isSafeHref } from "@/lib/cms/fields";
import { parseFaq, parseTags, tileOf } from "@/lib/blog-shared";
import { isId, type ActionResult } from "./types";

// The articles of the blog (Blog in the admin panel). Every action first checks that the admin is logged in, and cleans the input.

export type BlogInput = {
  title?: unknown;
  category?: unknown;
  summary?: unknown;
  cover?: unknown;
  tile?: unknown;
  content?: unknown;
  tags?: unknown;
  faq?: unknown;
  date?: unknown;
  position?: unknown;
  published?: unknown;
};

const text = (v: unknown, max: number, line = true) => {
  let s = typeof v === "string" ? v : "";
  if (line) s = s.replace(/[\r\n]+/g, " ");
  return s.trim().slice(0, max);
};
const link = (v: unknown) => {
  const s = text(v, 500);
  return isSafeHref(s) ? s : "";
};

function clean(input: BlogInput) {
  const title = text(input.title, 140);
  if (!title) throw new Error("Please write the title of the article.");
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(input.date ?? "")) ? new Date(`${input.date}T00:00:00.000Z`) : new Date();
  const content = text(input.content, 60000, false);
  if (input.published !== false && !content) throw new Error("Please write the text of the article before you show it on the website (or untick \"Show this article on the website\").");
  const faq = parseFaq(text(input.faq, 6000, false)).slice(0, 12);
  return {
    title,
    category: text(input.category, 40),
    summary: text(input.summary, 300),
    cover: link(input.cover),
    tile: tileOf(input.tile),
    content,
    tags: parseTags(text(input.tags, 600, false)) as unknown as Prisma.InputJsonValue,
    faq: faq as unknown as Prisma.InputJsonValue,
    publishedAt: Number.isNaN(date.getTime()) ? new Date() : date,
    published: input.published !== false,
  };
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "article";

async function freeSlug(title: string, ignoreId?: string) {
  const base = slugify(title);
  for (let n = 1; n < 200; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const hit = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (!hit || hit.id === ignoreId) return slug;
  }
  return `${base}-${Date.now()}`;
}

/** The Blog page, the articles and the sitemap must be built again (the pages are kept ready for speed). */
function refresh() {
  revalidatePath("/", "layout");
}

/**
 * Numbers the whole list in ONE statement. One update per article inside a transaction took longer than Prisma allows (5 s) once the list
 * had about 60 articles, so every save ended with an error although the article was already stored.
 */
async function renumber(ids: string[]) {
  await db.$executeRaw`UPDATE "BlogPost" AS p SET "sortOrder" = v.n::int FROM unnest(${ids}::text[]) WITH ORDINALITY AS v(id, n) WHERE p.id = v.id AND p."sortOrder" <> v.n`;
}

/** Puts an article at a place of the list (1 = first) and numbers the whole list again. */
async function place(id: string, position: number) {
  const list = await db.blogPost.findMany({ orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }], select: { id: true } });
  const ids = list.map((p) => p.id).filter((x) => x !== id);
  const at = Math.min(Math.max(Math.round(position) - 1, 0), ids.length);
  ids.splice(at, 0, id);
  await renumber(ids);
}

/** The article is already stored here: a problem with its place must not look like a failed save (pressing "Add" again made copies). */
async function placeSaved(id: string, position: number | null) {
  if (!position) return "";
  try {
    await place(id, position);
    return "";
  } catch (error) {
    console.error("Moving a blog article", error);
    alertFailure("Moving a blog article", error, "warning");
    return " It could not be moved to the chosen place; use the arrows in the list.";
  }
}

const asPosition = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) && n >= 1 ? n : null;
};

/** The reason shown to the admin: our own "Please ..." texts as they are, a few known database problems in plain words, and the cause is always logged and alerted. */
const fail = (error: unknown, what = "Saving a blog article"): ActionResult => {
  if (error instanceof Error && error.message.startsWith("Please")) return { ok: false, error: error.message };
  console.error(what, error);
  alertFailure(what, error, "warning");
  const code = (error as { code?: string } | null)?.code ?? "";
  const msg = error instanceof Error ? error.message : "";
  if (code === "P2002") return { ok: false, error: "Another article already has this address. Change the title a little and save again." };
  if (code === "P2000") return { ok: false, error: "One of the fields is too long. Shorten the title, the topic or the description and save again." };
  if (/P100[0-3]|P2024|connect|timed out|ECONN|terminating connection/i.test(code + " " + msg)) return { ok: false, error: "The database is not reachable right now. Wait a minute and press Save again; your text is still on this page." };
  return { ok: false, error: "Could not save the article (a server error; it has been reported). Your text is still on this page: copy it, then try again in a minute." };
};

/** Tells the search engines about an article that is shown on the website (never throws). */
const announce = (slug: string, published: boolean) => {
  if (published) after(() => notifySearchEngines([`/blog/${slug}`, "/blog"]));
};

export async function createBlogPost(input: BlogInput): Promise<ActionResult & { id?: string }> {
  await requireArea("blog");
  try {
    const data = clean(input);
    const last = await db.blogPost.aggregate({ _max: { sortOrder: true } });
    const row = await db.blogPost.create({ data: { ...data, slug: await freeSlug(data.title), sortOrder: (last._max.sortOrder ?? 0) + 1 }, select: { id: true, slug: true } });
    const note = await placeSaved(row.id, asPosition(input.position));
    refresh();
    announce(row.slug, data.published);
    return { ok: true, message: (data.published ? "Article added and shown on the website." : "Article added, but it is HIDDEN from the website.") + note, id: row.id };
  } catch (error) {
    return fail(error);
  }
}

export async function updateBlogPost(id: string, input: BlogInput): Promise<ActionResult> {
  await requireArea("blog");
  if (!isId(id)) return { ok: false, error: "That item does not exist." };
  try {
    const data = clean(input);
    const old = await db.blogPost.findUnique({ where: { id }, select: { title: true, slug: true } });
    if (!old) return { ok: false, error: "This article does not exist any more." };
    // the address of the article only changes when the title changes
    const slug = old.title === data.title ? old.slug : await freeSlug(data.title, id);
    await db.blogPost.update({ where: { id }, data: { ...data, slug } });
    const note = await placeSaved(id, asPosition(input.position));
    refresh();
    announce(slug, data.published);
    return { ok: true, message: (data.published ? "Saved. The website is updated." : "Saved, but this article is HIDDEN: it is not on the website until you tick \"Show this article on the website\" and save.") + note };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteBlogPost(id: string): Promise<ActionResult> {
  await requireArea("blog");
  if (!isId(id)) return { ok: false, error: "That item does not exist." };
  try {
    await db.blogPost.delete({ where: { id } });
    refresh();
    return { ok: true, message: "Article deleted." };
  } catch (error) {
    console.error("Deleting a blog article", error);
    return { ok: false, error: "Could not delete the article." };
  }
}

/** Moves an article one place up or down in the list of the Blog page. */
export async function moveBlogPost(id: string, direction: "up" | "down"): Promise<ActionResult> {
  await requireArea("blog");
  if (!isId(id)) return { ok: false, error: "That item does not exist." };
  try {
    const list = await db.blogPost.findMany({ orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }], select: { id: true } });
    const i = list.findIndex((p) => p.id === id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= list.length) return { ok: true, message: "" };
    [list[i], list[j]] = [list[j], list[i]];
    await renumber(list.map((p) => p.id));
    refresh();
    return { ok: true, message: "Moved." };
  } catch {
    return { ok: false, error: "Could not move the article." };
  }
}

export async function setBlogPostPublished(id: string, published: boolean): Promise<ActionResult> {
  await requireArea("blog");
  if (!isId(id)) return { ok: false, error: "That item does not exist." };
  try {
    const post = await db.blogPost.update({ where: { id }, data: { published }, select: { slug: true } });
    refresh();
    announce(post.slug, published);
    return { ok: true, message: published ? "Shown on the website." : "Hidden from the website." };
  } catch (error) {
    console.error("Showing or hiding a blog article", error);
    return { ok: false, error: "Could not change the article." };
  }
}
