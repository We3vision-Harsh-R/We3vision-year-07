import Link from "next/link";
import { getBlogEntries } from "@/lib/blog";
import { postsFor, servicesFor } from "@/lib/topic-clusters";

// The links of a topic cluster: on a service page its articles, on an article its service page. Nothing is drawn when there is none.
export async function TopicLinks({ path, slug }: { path?: string; slug?: string }) {
  // only the articles that exist (some live only in the database, and the owner can hide one): never a link to a 404
  const live = new Set(path ? (await getBlogEntries()).map((p) => p.slug) : []);
  const links = path
    ? postsFor(path)
        .filter(([s]) => live.has(s))
        .map(([s, title]) => ({ href: `/blog/${s}`, label: title }))
    : servicesFor(slug ?? "");
  if (!links.length) return null;
  const title = path ? "Read more on this topic" : "Related service";
  return (
    <nav className="rdg" aria-label={title}>
      <h2 className="rdg-t">{title}</h2>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} prefetch={false}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
