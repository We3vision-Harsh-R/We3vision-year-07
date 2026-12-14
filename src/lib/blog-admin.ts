import "server-only";
import { db } from "@/lib/db";

/**
 * The articles for the admin screens, in the order of the Blog page, WITHOUT their text.
 * The text, the FAQ and the tags of the 57 articles are about 410 KB; the screens that only list them (or draw the small preview of the Blog page)
 * need about 13 KB. The database is far away, so what is not needed must not be fetched (2.2 s before, 0.4 s now).
 */
export const listBlogLite = () =>
  db.blogPost.findMany({
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    select: { id: true, title: true, category: true, cover: true, tile: true, published: true, publishedAt: true },
  });
