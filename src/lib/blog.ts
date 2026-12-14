import "server-only";
import { cache } from "react";
import { db, hasDb } from "@/lib/db";
import { POSTS } from "@/lib/blog-posts";
import { SERIES } from "@/lib/blog-series";
import MERGED from "@/lib/blog-merged.json"; // copies of an article that now redirect to the first one (next.config.ts)
import BLOG_TILES from "@/lib/blog-tiles.json"; // the box shape of every article (landscape / square / portrait / tall): the covers are drawn for it by tools/make-blog-covers.mjs
import { dateLabel, tileOf, type BlogEntry, type FaqItem, parseContent } from "@/lib/blog-shared";

// The articles of the blog (Blog in the admin panel). Without a database (fresh checkout, build) the built-in articles of src/lib/blog-posts.ts are
// shown; with a database the admin panel decides. A database error is thrown, so the last good cached page stays online.

const BUILT_IN_TILE: Record<string, BlogEntry["tile"]> = {
  "what-is-uiux-design-and-why-does-it-matter-for-businesses": "portrait",
  "how-ai-can-automate-business-processes": "landscape",
};

const builtIn = (): BlogEntry[] =>
  POSTS.map((p, i) => ({
    id: p.slug,
    slug: p.slug,
    title: p.title,
    category: p.category,
    summary: p.summary,
    image: p.image,
    tile: BUILT_IN_TILE[p.slug] ?? "portrait",
    date: p.date,
    dateLabel: p.dateLabel,
    tags: p.tags,
    blocks: p.blocks,
    faq: p.faq,
    sortOrder: i + 1,
    published: true,
  }));

const asStrings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const asFaq = (v: unknown): FaqItem[] =>
  Array.isArray(v)
    ? v.flatMap((x) => {
        const o = x as { question?: unknown; answer?: unknown };
        return typeof o?.question === "string" && typeof o?.answer === "string" ? [{ question: o.question, answer: o.answer }] : [];
      })
    : [];

type Row = {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  cover: string;
  tile: string;
  content: string;
  tags: unknown;
  faq: unknown;
  publishedAt: Date;
  sortOrder: number;
  published: boolean;
};
export const rowToEntry = (r: Row): BlogEntry => {
  const date = r.publishedAt.toISOString().slice(0, 10);
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    category: r.category,
    summary: r.summary,
    image: r.cover,
    tile: tileOf(r.tile),
    date,
    dateLabel: dateLabel(date),
    tags: asStrings(r.tags),
    blocks: parseContent(r.content),
    faq: asFaq(r.faq),
    sortOrder: r.sortOrder,
    published: r.published,
  };
};

// The game series (lib/blog-series): 20 articles that live in the code, after the articles of the admin panel. A row with the same address in Admin > Blog
// replaces one of them (the row is shown instead), and an unpublished row with that address hides it.
const seriesEntries = (): BlogEntry[] =>
  SERIES.map((p, i) => ({
    id: p.slug,
    slug: p.slug,
    title: p.title,
    category: p.category,
    summary: p.summary,
    image: p.image,
    tile: tileOf((BLOG_TILES as Record<string, string>)[p.slug] ?? "landscape"),
    date: p.date,
    dateLabel: p.dateLabel,
    tags: p.tags,
    blocks: p.blocks,
    faq: p.faq,
    sortOrder: 100000 + i,
    published: true,
  }));

/** The published articles in the order of the Blog page (position first, then the newest), then the game series. */
// cache(): generateMetadata and the page of an article ask for the same rows; React runs each read once per request.
export const getBlogEntries = cache(readBlogEntries);
async function readBlogEntries(): Promise<BlogEntry[]> {
  if (!hasDb) return [...builtIn(), ...seriesEntries().filter((s) => !POSTS.some((p) => p.slug === s.slug))];
  const [rows, hidden] = await Promise.all([
    db.blogPost.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }] }),
    db.blogPost.findMany({ where: { published: false }, select: { slug: true } }),
  ]);
  const taken = new Set([...rows.map((r) => r.slug), ...hidden.map((r) => r.slug)]);
  return [...rows.filter((r) => !(r.slug in MERGED)).map(rowToEntry), ...seriesEntries().filter((s) => !taken.has(s.slug))];
}

export const getBlogEntry = cache(readBlogEntry);
async function readBlogEntry(slug: string): Promise<BlogEntry | null> {
  if (!hasDb) return [...builtIn(), ...seriesEntries()].find((p) => p.slug === slug) ?? null;
  const row = await db.blogPost.findFirst({ where: { slug } });
  if (row) return row.published ? rowToEntry(row) : null;
  return seriesEntries().find((p) => p.slug === slug) ?? null;
}
