import { clampTitle } from "@/lib/seo/title";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JobPage } from "@/components/site/career/job-page";
import { JsonLd } from "@/components/site/json-ld";
import { breadcrumbNode, siteBase } from "@/lib/seo/schema";
import { getCareerSetup, getOpenJob, getOpenJobs } from "@/lib/careers";
import { SHARE_IMAGE } from "@/lib/share-image";

// The page of one job. The jobs are written in the admin panel (Careers > Jobs). Served from cache; saving a job refreshes it.
export const revalidate = 600;

export const generateStaticParams = async () => {
  try {
    return (await getOpenJobs()).map((j) => ({ slug: j.slug }));
  } catch {
    return [];
  }
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const job = await getOpenJob((await params).slug);
  if (!job) return { title: "Position not found | We3vision", robots: { index: false } };
  const path = `/careers/${job.slug}`;
  const raw = job.summary || `${job.title} at We3vision in ${job.location}. Read about the role and apply.`;
  const description = raw.length >= 70 ? raw : `${raw} Join We3vision Private Limited and apply online.`;
  return {
    title: clampTitle(`${job.title}: Job in ${job.location} | We3vision`),
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, locale: "en_IN", siteName: "We3vision Private Limited", title: `${job.title} at We3vision`, description, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: `${job.title} at We3vision`, description, images: [SHARE_IMAGE.url] },
  };
}

const EMPLOYMENT: Record<string, string> = { "Full-time": "FULL_TIME", "Part-time": "PART_TIME", Internship: "INTERN", Contract: "CONTRACTOR" };

export default async function CareerJob({ params }: { params: Promise<{ slug: string }> }) {
  const job = await getOpenJob((await params).slug);
  if (!job) notFound();
  const { questions } = await getCareerSetup();
  // what search engines read about the job (Google for Jobs)
  const ld = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [job.description, ...job.responsibilities, ...job.requirements].filter(Boolean).join("\n\n"),
    datePosted: job.postedAt.slice(0, 10),
    ...(job.closesAt ? { validThrough: job.closesAt } : {}),
    employmentType: EMPLOYMENT[job.workType] ?? "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: "We3vision Private Limited" },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location, ...(/surat/i.test(job.location) ? { addressCountry: "IN" } : {}) } },
  };
  // (the texts of the job come from the admin panel: the JSON is escaped so that no text can close the script tag or start HTML in it)
  const json = JSON.stringify(ld).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} /* safe: JSON.stringify output with <, >, & escaped, so it cannot leave the script tag */ />
      <JsonLd graph={[breadcrumbNode(`${siteBase()}/careers/${job.slug}`, [{ name: "Home", url: `${siteBase()}/` }, { name: "Careers", url: `${siteBase()}/careers` }, { name: job.title, url: `${siteBase()}/careers/${job.slug}` }])]} />
      <JobPage job={job} questions={questions} />
    </>
  );
}
