import { clampTitle } from "@/lib/seo/title";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPost } from "@/components/site/blog-post";
import { PageSections } from "@/components/site/sections";
import { TopicLinks } from "@/components/site/topic-links";
import { getBlogEntries, getBlogEntry } from "@/lib/blog";
import { getSiteSettings } from "@/lib/cms/queries";
import { SHARE_IMAGE } from "@/lib/share-image";

// One article of the blog. The articles are written in the admin panel (Blog). Served from cache; saving an article refreshes it.
export const revalidate = 600;

export const generateStaticParams = async () => {
  try {
    return (await getBlogEntries()).map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = await getBlogEntry((await params).slug);
  if (!post) return {};
  const path = `/blog/${post.slug}`;
  return {
    // search results cut a title at about 60 characters: the brand name is added only when it still fits
    title: `${post.title} | We3vision`.length <= 60 ? `${post.title} | We3vision` : clampTitle(post.title),
    description: post.summary.length <= 160 ? post.summary : `${post.summary.slice(0, 157).replace(/s+S*$/, "")}...`,
    alternates: { canonical: path },
    openGraph: { type: "article", url: path, locale: "en_IN", siteName: "We3vision Private Limited", title: post.title, description: post.summary, publishedTime: post.date, images: [post.image || SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: post.title, description: post.summary, images: [post.image || SHARE_IMAGE.url] },
  };
}

export default async function BlogArticle({ params }: { params: Promise<{ slug: string }> }) {
  // the article, the settings and the list of articles are read at the same time (not one after the other)
  const [post, site, all] = await Promise.all([getBlogEntry((await params).slug), getSiteSettings(), getBlogEntries().catch(() => [])]);
  if (!post) notFound();
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
  // related articles: the same topic first, then the newest others (three at most)
  const same = all.filter((p) => p.category === post.category);
  const at = same.findIndex((p) => p.slug === post.slug);
  const near = same.length > 4 && at >= 0 ? [1, 2, 3].map((k) => same[(at + k) % same.length]) : same.filter((p) => p.slug !== post.slug);
  const related = [...near, ...all.filter((p) => p.category !== post.category)].slice(0, 3);
  return (
    <>
      <BlogPost post={post} base={base} related={related} />
      <TopicLinks slug={post.slug} />
      <PageSections
        sections={[{ id: "contact", type: "contact", data: { chip: "Let's talk", heading: "Want To Build\nSomething?", text: "Tell us about your project and the We3vision team will get back to you.", buttonLabel: "Send a message" } }]}
        site={site}
        skin="modern"
        page="blog"
      />
    </>
  );
}
